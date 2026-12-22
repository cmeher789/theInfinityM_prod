import csv
import io
import json
import os
import random
import string
from datetime import datetime
from functools import wraps

import bcrypt
import jwt
import pymysql
import pymysql.cursors
from flask import Blueprint, request, jsonify, g, Response
from dotenv import load_dotenv
from sqlalchemy.engine import make_url

from .utils import decode_jwt

load_dotenv()

exam_bp = Blueprint('exam', __name__)


def _db_config(db_name_env, default_db=None):
    """Build pymysql settings from DATABASE_URL (the same one the main app uses).

    Credentials come only from the environment; there is no hardcoded fallback.
    DB_HOST / DB_PORT / DB_USER / DB_PASSWORD override the URL when set.
    """
    url = make_url(os.environ['DATABASE_URL']) if os.getenv('DATABASE_URL') else None
    return {
        'host': os.getenv('DB_HOST') or (url.host if url else None) or 'localhost',
        'port': int(os.getenv('DB_PORT') or (url.port if url and url.port else 3306)),
        'user': os.getenv('DB_USER') or (url.username if url else None),
        'password': os.getenv('DB_PASSWORD') or (url.password if url else None) or '',
        'database': os.getenv(db_name_env) or default_db or (url.database if url else None),
        'charset': 'utf8mb4',
        'cursorclass': pymysql.cursors.DictCursor,
    }


def get_exam_db():
    return pymysql.connect(**_db_config('EXAM_DB_NAME', 'infinitym_exam'))


def get_main_db():
    # Main DB defaults to the database named in DATABASE_URL.
    return pymysql.connect(**_db_config('MAIN_DB_NAME'))


def _decode_main_token():
    """Verify the main-site JWT with the same secret the login route signs with."""
    auth = request.headers.get('Authorization', '')
    if not auth.startswith('Bearer '):
        return None
    return decode_jwt(auth.split(' ', 1)[1])


def _provision_exam_user(main_user_id, email, full_name, role):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT id FROM users WHERE email = %s', (email,))
            row = cur.fetchone()
            if row:
                return row['id']
            exam_role = 'admin' if role == 'admin' else 'user'
            dummy_hash = bcrypt.hashpw(os.urandom(16), bcrypt.gensalt()).decode()
            cur.execute(
                'INSERT INTO users (full_name, email, phone, password_hash, program, role) VALUES (%s,%s,%s,%s,%s,%s)',
                (full_name or email.split('@')[0], email, '', dummy_hash, 'The Infinity M', exam_role)
            )
            conn.commit()
            return cur.lastrowid
    finally:
        conn.close()


def exam_login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        payload = _decode_main_token()
        if not payload:
            return jsonify({'error': 'Authentication required. Please log in.'}), 401
        conn = get_main_db()
        try:
            with conn.cursor() as cur:
                cur.execute('SELECT id, email, full_name, role FROM users WHERE id = %s', (payload['sub'],))
                main_user = cur.fetchone()
        finally:
            conn.close()
        if not main_user:
            return jsonify({'error': 'User not found'}), 401
        exam_id = _provision_exam_user(
            main_user['id'], main_user['email'], main_user['full_name'], main_user['role']
        )
        g.exam_user_id = exam_id
        g.exam_role = 'admin' if main_user['role'] == 'admin' else 'user'
        g.main_user = main_user
        return f(*args, **kwargs)
    return decorated


def exam_admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        payload = _decode_main_token()
        if not payload:
            return jsonify({'error': 'Authentication required'}), 401
        if payload.get('role') != 'admin':
            return jsonify({'error': 'Admin only'}), 403
        conn = get_main_db()
        try:
            with conn.cursor() as cur:
                cur.execute('SELECT id, email, full_name, role FROM users WHERE id = %s', (payload['sub'],))
                main_user = cur.fetchone()
        finally:
            conn.close()
        if not main_user:
            return jsonify({'error': 'User not found'}), 401
        exam_id = _provision_exam_user(
            main_user['id'], main_user['email'], main_user['full_name'], main_user['role']
        )
        g.exam_user_id = exam_id
        g.exam_role = 'admin'
        g.main_user = main_user
        return f(*args, **kwargs)
    return decorated


# ── Whoami ──────────────────────────────────────────────────────────────────

@exam_bp.route('/me', methods=['GET'])
@exam_login_required
def exam_me():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'SELECT id, full_name, email, program, role, created_at FROM users WHERE id = %s',
                (g.exam_user_id,)
            )
            user = cur.fetchone()
        if user and user.get('created_at'):
            user['created_at'] = user['created_at'].isoformat()
        return jsonify(user)
    finally:
        conn.close()


# ── Dashboard ────────────────────────────────────────────────────────────────

@exam_bp.route('/dashboard', methods=['GET'])
@exam_login_required
def exam_dashboard():
    user_id = g.exam_user_id
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM users WHERE id = %s', (user_id,))
            user = cur.fetchone()
            cur.execute('SELECT * FROM settings WHERE id = 1')
            cfg = cur.fetchone()
            cur.execute('SELECT * FROM exam_attempts WHERE user_id = %s ORDER BY started_at DESC', (user_id,))
            attempts = cur.fetchall()
            passed_attempt = next((a for a in attempts if a.get('passed') == 1), None)
            cert = None
            if passed_attempt:
                cur.execute('SELECT * FROM certificates WHERE attempt_id = %s', (passed_attempt['id'],))
                cert = cur.fetchone()

        can_attempt = len(attempts) < cfg['max_attempts'] and not passed_attempt

        def serialize_attempt(a):
            return {
                'id': a['id'],
                'score': a['score'],
                'percentage': float(a['percentage']) if a['percentage'] is not None else None,
                'passed': bool(a['passed']),
                'started_at': a['started_at'].isoformat() if a['started_at'] else None,
                'submitted_at': a['submitted_at'].isoformat() if a['submitted_at'] else None,
            }

        return jsonify({
            'user': {'id': user['id'], 'full_name': user['full_name'], 'email': user['email'],
                     'program': user['program']},
            'settings': cfg,
            'attempts': [serialize_attempt(a) for a in attempts],
            'passed_attempt': serialize_attempt(passed_attempt) if passed_attempt else None,
            'certificate': {
                'certificate_no': cert['certificate_no'],
                'issued_at': cert['issued_at'].isoformat(),
                'status': cert.get('status', 'approved'),
            } if cert else None,
            'can_attempt': can_attempt,
            'attempts_left': max(0, cfg['max_attempts'] - len(attempts)),
        })
    finally:
        conn.close()


# ── Exam flow ────────────────────────────────────────────────────────────────

@exam_bp.route('/start', methods=['POST'])
@exam_login_required
def exam_start():
    user_id = g.exam_user_id
    if g.exam_role != 'user':
        return jsonify({'error': 'Admin accounts cannot take the exam'}), 403

    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM settings WHERE id = 1')
            cfg = cur.fetchone()
            cur.execute('SELECT id FROM exam_attempts WHERE user_id = %s AND submitted_at IS NULL', (user_id,))
            in_progress = cur.fetchone()
            if in_progress:
                return jsonify({'attemptId': in_progress['id']})

            cur.execute('SELECT id FROM exam_attempts WHERE user_id = %s', (user_id,))
            all_attempts = cur.fetchall()
            if len(all_attempts) >= cfg['max_attempts']:
                return jsonify({'error': 'Max attempts reached'}), 403

            cur.execute('SELECT id FROM exam_attempts WHERE user_id = %s AND passed = 1', (user_id,))
            if cur.fetchone():
                return jsonify({'error': 'Already passed'}), 403

            question_ids = []
            for level, count in [('basic', 7), ('intermediate', 7), ('advanced', 6)]:
                cur.execute(
                    'SELECT id FROM questions WHERE level = %s AND is_active = 1 ORDER BY RAND() LIMIT %s',
                    (level, count)
                )
                question_ids.extend([r['id'] for r in cur.fetchall()])

            random.shuffle(question_ids)
            cur.execute(
                'INSERT INTO exam_attempts (user_id, question_ids) VALUES (%s, %s)',
                (user_id, json.dumps(question_ids))
            )
            conn.commit()
            return jsonify({'attemptId': cur.lastrowid})
    finally:
        conn.close()


@exam_bp.route('/questions', methods=['GET'])
@exam_login_required
def exam_questions():
    user_id = g.exam_user_id
    attempt_id = request.args.get('attemptId')
    if not attempt_id:
        return jsonify({'error': 'attemptId required'}), 400

    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM exam_attempts WHERE id = %s AND user_id = %s', (attempt_id, user_id))
            attempt = cur.fetchone()
            if not attempt:
                return jsonify({'error': 'Not found'}), 404
            if attempt['submitted_at']:
                return jsonify({'error': 'Exam already submitted'}), 410

            question_ids = attempt['question_ids'] if isinstance(attempt['question_ids'], list) else json.loads(attempt['question_ids'])
            fmt = ','.join(['%s'] * len(question_ids))
            cur.execute(
                f'SELECT id, question, option_a, option_b, option_c, option_d FROM questions WHERE id IN ({fmt})',
                question_ids
            )
            rows = {r['id']: r for r in cur.fetchall()}
            ordered = [rows[qid] for qid in question_ids if qid in rows]

            cur.execute('SELECT exam_duration_minutes FROM settings WHERE id = 1')
            settings = cur.fetchone()

        saved_answers = attempt['answers']
        if saved_answers and isinstance(saved_answers, str):
            saved_answers = json.loads(saved_answers)
        elif not saved_answers:
            saved_answers = {}

        return jsonify({
            'questions': ordered,
            'duration': settings['exam_duration_minutes'],
            'startedAt': attempt['started_at'].isoformat() if attempt['started_at'] else None,
            'savedAnswers': {str(k): v for k, v in (saved_answers or {}).items()},
        })
    finally:
        conn.close()


@exam_bp.route('/save', methods=['POST'])
@exam_login_required
def exam_save():
    user_id = g.exam_user_id
    data = request.get_json()
    attempt_id = data.get('attemptId')
    answers = data.get('answers', {})

    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'SELECT id FROM exam_attempts WHERE id = %s AND user_id = %s AND submitted_at IS NULL',
                (attempt_id, user_id)
            )
            if not cur.fetchone():
                return jsonify({'error': 'Not found'}), 404
            cur.execute('UPDATE exam_attempts SET answers = %s WHERE id = %s',
                        (json.dumps(answers), attempt_id))
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


@exam_bp.route('/submit', methods=['POST'])
@exam_login_required
def exam_submit():
    user_id = g.exam_user_id
    data = request.get_json()
    attempt_id = data.get('attemptId')
    answers = data.get('answers', {})

    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'SELECT * FROM exam_attempts WHERE id = %s AND user_id = %s AND submitted_at IS NULL',
                (attempt_id, user_id)
            )
            attempt = cur.fetchone()
            if not attempt:
                return jsonify({'error': 'Not found or already submitted'}), 404

            question_ids = attempt['question_ids'] if isinstance(attempt['question_ids'], list) else json.loads(attempt['question_ids'])
            fmt = ','.join(['%s'] * len(question_ids))
            cur.execute(f'SELECT id, correct_option FROM questions WHERE id IN ({fmt})', question_ids)
            answer_map = {str(r['id']): r['correct_option'] for r in cur.fetchall()}

            cur.execute('SELECT pass_percentage, questions_per_exam FROM settings WHERE id = 1')
            cfg = cur.fetchone()

            score = sum(1 for qid in question_ids if str(answers.get(str(qid))) == answer_map.get(str(qid)))
            total = cfg['questions_per_exam']
            percentage = round((score / total) * 100, 2)
            passed = 1 if percentage >= cfg['pass_percentage'] else 0

            cur.execute(
                'UPDATE exam_attempts SET answers=%s, score=%s, percentage=%s, passed=%s, submitted_at=NOW() WHERE id=%s',
                (json.dumps(answers), score, percentage, passed, attempt_id)
            )
            conn.commit()

            cert_no = None
            if passed:
                cert_no = 'IM-' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=10))
                try:
                    cur.execute(
                        'INSERT INTO certificates (certificate_no, user_id, attempt_id, status) VALUES (%s,%s,%s,%s)',
                        (cert_no, user_id, attempt_id, 'approved')
                    )
                    conn.commit()
                except Exception:
                    cur.execute('SELECT certificate_no FROM certificates WHERE attempt_id = %s', (attempt_id,))
                    row = cur.fetchone()
                    if row:
                        cert_no = row['certificate_no']

        return jsonify({'score': score, 'percentage': percentage, 'passed': bool(passed),
                        'total': total, 'certificate_no': cert_no})
    finally:
        conn.close()


# ── Admin: Stats ─────────────────────────────────────────────────────────────

@exam_bp.route('/admin/stats', methods=['GET'])
@exam_admin_required
def admin_stats():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT COUNT(*) AS total FROM users WHERE role="user"')
            total_users = cur.fetchone()['total']
            cur.execute('SELECT COUNT(*) AS total FROM exam_attempts WHERE submitted_at IS NOT NULL')
            total_attempts = cur.fetchone()['total']
            cur.execute('SELECT COUNT(*) AS total FROM exam_attempts WHERE passed=1')
            total_passed = cur.fetchone()['total']
            cur.execute('SELECT COUNT(*) AS total FROM questions WHERE is_active=1')
            total_questions = cur.fetchone()['total']
            cur.execute('SELECT COUNT(*) AS total FROM internship_tasks WHERE is_active=1')
            total_tasks = cur.fetchone()['total']
            cur.execute("SELECT COUNT(*) AS total FROM task_submissions WHERE status='pending'")
            pending_subs = cur.fetchone()['total']
            cur.execute("SELECT COUNT(*) AS total FROM certificates WHERE status='pending'")
            pending_certs = cur.fetchone()['total']
            cur.execute('SELECT * FROM settings WHERE id=1')
            settings = cur.fetchone()
            cur.execute('''SELECT u.full_name, u.email, u.program,
                           a.score, a.percentage, a.passed, a.submitted_at
                           FROM exam_attempts a JOIN users u ON u.id=a.user_id
                           WHERE a.submitted_at IS NOT NULL
                           ORDER BY a.submitted_at DESC LIMIT 20''')
            recent = cur.fetchall()
            for r in recent:
                if r.get('submitted_at'):
                    r['submitted_at'] = r['submitted_at'].isoformat()
                if r.get('percentage'):
                    r['percentage'] = float(r['percentage'])
                r['passed'] = bool(r['passed'])
        return jsonify({
            'total_users': total_users,
            'total_attempts': total_attempts,
            'total_passed': total_passed,
            'total_questions': total_questions,
            'total_tasks': total_tasks,
            'pending_submissions': pending_subs,
            'pending_certs': pending_certs,
            'settings': settings,
            'recent_submissions': recent,
        })
    finally:
        conn.close()


# ── Admin: Settings ──────────────────────────────────────────────────────────

@exam_bp.route('/admin/settings', methods=['GET', 'PUT'])
@exam_admin_required
def admin_settings():
    conn = get_exam_db()
    try:
        if request.method == 'GET':
            with conn.cursor() as cur:
                cur.execute('SELECT * FROM settings WHERE id=1')
                return jsonify(cur.fetchone())
        data = request.get_json()
        with conn.cursor() as cur:
            cur.execute(
                'UPDATE settings SET exam_duration_minutes=%s, pass_percentage=%s, questions_per_exam=%s, max_attempts=%s WHERE id=1',
                (data.get('exam_duration_minutes', 60), data.get('pass_percentage', 75),
                 data.get('questions_per_exam', 50), data.get('max_attempts', 3))
            )
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


# ── Admin: Questions ─────────────────────────────────────────────────────────

@exam_bp.route('/admin/questions', methods=['GET'])
@exam_admin_required
def admin_questions():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM questions ORDER BY level, id')
            return jsonify(cur.fetchall())
    finally:
        conn.close()


@exam_bp.route('/admin/questions', methods=['POST'])
@exam_admin_required
def admin_add_question():
    data = request.get_json()
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'INSERT INTO questions (question,option_a,option_b,option_c,option_d,correct_option,level) VALUES (%s,%s,%s,%s,%s,%s,%s)',
                (data['question'], data['option_a'], data['option_b'], data['option_c'],
                 data['option_d'], data['correct_option'].upper(), data['level'].lower())
            )
            conn.commit()
        return jsonify({'ok': True, 'id': cur.lastrowid})
    finally:
        conn.close()


@exam_bp.route('/admin/questions/<int:qid>', methods=['GET'])
@exam_admin_required
def admin_get_question(qid):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM questions WHERE id = %s', (qid,))
            q = cur.fetchone()
        if not q:
            return jsonify({'error': 'Not found'}), 404
        return jsonify(q)
    finally:
        conn.close()


@exam_bp.route('/admin/questions/<int:qid>', methods=['PUT'])
@exam_admin_required
def admin_update_question(qid):
    data = request.get_json()
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'UPDATE questions SET question=%s,option_a=%s,option_b=%s,option_c=%s,option_d=%s,correct_option=%s,level=%s WHERE id=%s',
                (data['question'], data['option_a'], data['option_b'], data['option_c'],
                 data['option_d'], data['correct_option'].upper(), data['level'].lower(), qid)
            )
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


@exam_bp.route('/admin/questions/<int:qid>', methods=['DELETE'])
@exam_admin_required
def admin_delete_question(qid):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('DELETE FROM questions WHERE id=%s', (qid,))
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


@exam_bp.route('/admin/questions/<int:qid>/toggle', methods=['POST'])
@exam_admin_required
def admin_toggle_question(qid):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('UPDATE questions SET is_active = 1 - is_active WHERE id = %s', (qid,))
            conn.commit()
            cur.execute('SELECT is_active FROM questions WHERE id = %s', (qid,))
            row = cur.fetchone()
        return jsonify({'ok': True, 'is_active': bool(row['is_active']) if row else None})
    finally:
        conn.close()


@exam_bp.route('/admin/questions/import', methods=['POST'])
@exam_admin_required
def admin_import_questions():
    f = request.files.get('csv')
    if not f:
        return jsonify({'error': 'No CSV file uploaded'}), 400
    text = f.read().decode('utf-8-sig')
    reader = csv.DictReader(io.StringIO(text))
    inserted = 0
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            for row in reader:
                q = row.get('question', '').strip()
                if not q:
                    continue
                cur.execute(
                    'INSERT INTO questions (question,option_a,option_b,option_c,option_d,correct_option,level) VALUES (%s,%s,%s,%s,%s,%s,%s)',
                    (q, row.get('option_a',''), row.get('option_b',''), row.get('option_c',''), row.get('option_d',''),
                     row.get('correct_option','A').upper(), row.get('level','basic').lower())
                )
                inserted += 1
        conn.commit()
    finally:
        conn.close()
    return jsonify({'ok': True, 'inserted': inserted})


# ── Admin: Users ─────────────────────────────────────────────────────────────

@exam_bp.route('/admin/users', methods=['GET'])
@exam_admin_required
def admin_users():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT id, full_name, email, program, role, created_at FROM users ORDER BY created_at DESC')
            users = cur.fetchall()
            for u in users:
                if u.get('created_at'):
                    u['created_at'] = u['created_at'].isoformat()
        return jsonify(users)
    finally:
        conn.close()


# ── Admin: Submissions ───────────────────────────────────────────────────────

@exam_bp.route('/admin/submissions', methods=['GET'])
@exam_admin_required
def admin_submissions():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('''
                SELECT s.id, s.task_id, s.user_id, s.answer, s.link,
                       s.status, s.admin_feedback, s.reviewed_at, s.submitted_at,
                       u.full_name, u.email, t.title AS task_title
                FROM task_submissions s
                JOIN users u ON u.id = s.user_id
                JOIN internship_tasks t ON t.id = s.task_id
                ORDER BY s.submitted_at DESC
            ''')
            rows = cur.fetchall()
            for r in rows:
                for col in ('submitted_at', 'reviewed_at'):
                    if r.get(col):
                        r[col] = r[col].isoformat()
        return jsonify(rows)
    finally:
        conn.close()


@exam_bp.route('/admin/submissions/<int:sid>', methods=['PUT'])
@exam_admin_required
def admin_update_submission(sid):
    data = request.get_json()
    status = data.get('status')
    feedback = data.get('admin_feedback', '')
    allowed = ('approved', 'needs_revision', 'rejected')
    if status not in allowed:
        return jsonify({'error': f'Status must be one of {allowed}'}), 400
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'UPDATE task_submissions SET status=%s, admin_feedback=%s, reviewed_at=NOW() WHERE id=%s',
                (status, feedback, sid)
            )
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


# ── Admin: Certificates ──────────────────────────────────────────────────────

@exam_bp.route('/admin/certificates', methods=['GET'])
@exam_admin_required
def admin_certificates():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('''
                SELECT c.id, c.certificate_no, c.status, c.issued_at, c.approved_at, c.admin_note,
                       u.full_name, u.email, u.program,
                       a.score, a.percentage
                FROM certificates c
                JOIN users u ON u.id = c.user_id
                JOIN exam_attempts a ON a.id = c.attempt_id
                ORDER BY c.issued_at DESC
            ''')
            rows = cur.fetchall()
            for r in rows:
                for col in ('issued_at', 'approved_at'):
                    if r.get(col):
                        r[col] = r[col].isoformat()
                if r.get('percentage'):
                    r['percentage'] = float(r['percentage'])
        return jsonify(rows)
    finally:
        conn.close()


@exam_bp.route('/admin/certificates/<int:cid>/approve', methods=['POST'])
@exam_admin_required
def admin_approve_cert(cid):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE certificates SET status='approved', approved_at=NOW() WHERE id=%s", (cid,)
            )
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


@exam_bp.route('/admin/certificates/<int:cid>/reject', methods=['POST'])
@exam_admin_required
def admin_reject_cert(cid):
    data = request.get_json() or {}
    note = data.get('note', '')
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE certificates SET status='rejected', admin_note=%s WHERE id=%s", (note, cid)
            )
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


# ── Admin: Internships ───────────────────────────────────────────────────────

@exam_bp.route('/admin/internships', methods=['GET'])
@exam_admin_required
def admin_list_internships():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('''
                SELECT t.*,
                  (SELECT COUNT(*) FROM task_submissions s WHERE s.task_id = t.id) AS submission_count,
                  (SELECT COUNT(*) FROM task_submissions s WHERE s.task_id = t.id AND s.status = 'pending') AS pending_count
                FROM internship_tasks t ORDER BY t.created_at DESC
            ''')
            rows = cur.fetchall()
            for r in rows:
                if r.get('created_at'):
                    r['created_at'] = r['created_at'].isoformat()
                if r.get('deadline') and not isinstance(r['deadline'], str):
                    r['deadline'] = r['deadline'].isoformat()
        return jsonify(rows)
    finally:
        conn.close()


@exam_bp.route('/admin/internships', methods=['POST'])
@exam_admin_required
def admin_create_internship():
    data = request.get_json()
    if not data.get('title'):
        return jsonify({'error': 'Title required'}), 400
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'INSERT INTO internship_tasks (title, description, instructions, resources, deadline, assigned_to) VALUES (%s,%s,%s,%s,%s,%s)',
                (data['title'], data.get('description'), data.get('instructions'),
                 data.get('resources'), data.get('deadline'), data.get('assigned_to', 'all'))
            )
            conn.commit()
            return jsonify({'ok': True, 'id': cur.lastrowid})
    finally:
        conn.close()


@exam_bp.route('/admin/internships/<int:tid>', methods=['PUT'])
@exam_admin_required
def admin_update_internship(tid):
    data = request.get_json()
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                'UPDATE internship_tasks SET title=%s, description=%s, instructions=%s, resources=%s, deadline=%s WHERE id=%s',
                (data.get('title'), data.get('description'), data.get('instructions'),
                 data.get('resources'), data.get('deadline'), tid)
            )
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


@exam_bp.route('/admin/internships/<int:tid>', methods=['DELETE'])
@exam_admin_required
def admin_delete_internship(tid):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('DELETE FROM internship_tasks WHERE id=%s', (tid,))
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


@exam_bp.route('/admin/internships/<int:tid>/toggle', methods=['POST'])
@exam_admin_required
def admin_toggle_internship(tid):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('UPDATE internship_tasks SET is_active = 1 - is_active WHERE id=%s', (tid,))
            conn.commit()
            cur.execute('SELECT is_active FROM internship_tasks WHERE id=%s', (tid,))
            row = cur.fetchone()
        return jsonify({'ok': True, 'is_active': bool(row['is_active']) if row else None})
    finally:
        conn.close()


# ── Admin: Export CSV ────────────────────────────────────────────────────────

@exam_bp.route('/admin/export', methods=['GET'])
@exam_admin_required
def admin_export():
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('''
                SELECT u.full_name, u.email, u.phone, u.program, u.created_at,
                  e.score, e.percentage, e.passed, e.submitted_at,
                  c.certificate_no, c.issued_at AS cert_issued
                FROM users u
                LEFT JOIN exam_attempts e ON e.user_id = u.id AND e.passed = 1
                LEFT JOIN certificates c ON c.user_id = u.id
                WHERE u.role = 'user'
                ORDER BY u.created_at DESC
            ''')
            rows = cur.fetchall()

    finally:
        conn.close()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(['Name', 'Email', 'Phone', 'Program', 'Registered',
                     'Score', 'Percentage', 'Passed', 'Exam Date',
                     'Certificate No', 'Cert Issued'])
    for r in rows:
        writer.writerow([
            r['full_name'], r['email'], r.get('phone', ''), r.get('program', ''),
            r['created_at'].strftime('%d-%m-%Y') if r.get('created_at') else '',
            r.get('score', ''),
            f"{float(r['percentage']):.1f}" if r.get('percentage') else '',
            'Yes' if r.get('passed') == 1 else ('No' if r.get('passed') == 0 else ''),
            r['submitted_at'].strftime('%d-%m-%Y') if r.get('submitted_at') else '',
            r.get('certificate_no', ''),
            r['cert_issued'].strftime('%d-%m-%Y') if r.get('cert_issued') else '',
        ])

    filename = f"interns-{datetime.now().strftime('%Y-%m-%d')}.csv"
    return Response(
        buf.getvalue(),
        mimetype='text/csv',
        headers={'Content-Disposition': f'attachment; filename="{filename}"'}
    )


# ── User: Internship tasks ───────────────────────────────────────────────────

@exam_bp.route('/internships', methods=['GET'])
@exam_login_required
def user_internships():
    user_id = g.exam_user_id
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('''
                SELECT t.*,
                  (SELECT id FROM task_submissions s WHERE s.task_id = t.id AND s.user_id = %s LIMIT 1) AS my_submission_id,
                  (SELECT status FROM task_submissions s WHERE s.task_id = t.id AND s.user_id = %s LIMIT 1) AS my_status
                FROM internship_tasks t
                WHERE t.is_active = 1
                ORDER BY t.created_at DESC
            ''', (user_id, user_id))
            rows = cur.fetchall()
            for r in rows:
                if r.get('created_at'):
                    r['created_at'] = r['created_at'].isoformat()
                if r.get('deadline') and not isinstance(r['deadline'], str):
                    r['deadline'] = r['deadline'].isoformat()
        return jsonify(rows)
    finally:
        conn.close()


@exam_bp.route('/internships/<int:tid>/submit', methods=['POST'])
@exam_login_required
def user_submit_internship(tid):
    user_id = g.exam_user_id
    data = request.get_json()
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT id FROM internship_tasks WHERE id=%s AND is_active=1', (tid,))
            if not cur.fetchone():
                return jsonify({'error': 'Task not found'}), 404

            cur.execute('SELECT id FROM task_submissions WHERE task_id=%s AND user_id=%s', (tid, user_id))
            existing = cur.fetchone()
            if existing:
                cur.execute(
                    'UPDATE task_submissions SET answer=%s, link=%s, status=%s, submitted_at=NOW() WHERE id=%s',
                    (data.get('submission_text'), data.get('submission_url'), 'pending', existing['id'])
                )
            else:
                cur.execute(
                    'INSERT INTO task_submissions (task_id, user_id, answer, link) VALUES (%s,%s,%s,%s)',
                    (tid, user_id, data.get('submission_text'), data.get('submission_url'))
                )
            conn.commit()
        return jsonify({'ok': True})
    finally:
        conn.close()


# ── Certificate: verify & download ──────────────────────────────────────────

@exam_bp.route('/certificate/verify/<cert_no>', methods=['GET'])
def certificate_verify(cert_no):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('''
                SELECT c.certificate_no, c.status, c.issued_at,
                       u.full_name, u.program,
                       a.score, a.percentage
                FROM certificates c
                JOIN users u ON u.id = c.user_id
                JOIN exam_attempts a ON a.id = c.attempt_id
                WHERE c.certificate_no = %s
            ''', (cert_no,))
            cert = cur.fetchone()
        if not cert:
            return jsonify({'error': 'Certificate not found'}), 404
        cert['issued_at'] = cert['issued_at'].isoformat() if cert.get('issued_at') else None
        cert['percentage'] = float(cert['percentage']) if cert.get('percentage') else None
        return jsonify(cert)
    finally:
        conn.close()


@exam_bp.route('/certificate/download/<cert_no>', methods=['GET'])
@exam_login_required
def certificate_download(cert_no):
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('''
                SELECT c.certificate_no, c.status, c.issued_at,
                       u.full_name, u.program,
                       a.score, a.percentage
                FROM certificates c
                JOIN users u ON u.id = c.user_id
                JOIN exam_attempts a ON a.id = c.attempt_id
                WHERE c.certificate_no = %s AND c.user_id = %s
            ''', (cert_no, g.exam_user_id))
            cert = cur.fetchone()
            if not cert:
                # Admin can download any cert
                if g.exam_role == 'admin':
                    cur.execute('''
                        SELECT c.certificate_no, c.status, c.issued_at,
                               u.full_name, u.program,
                               a.score, a.percentage
                        FROM certificates c
                        JOIN users u ON u.id = c.user_id
                        JOIN exam_attempts a ON a.id = c.attempt_id
                        WHERE c.certificate_no = %s
                    ''', (cert_no,))
                    cert = cur.fetchone()
            if not cert:
                return jsonify({'error': 'Certificate not found'}), 404
    finally:
        conn.close()

    base_url = os.getenv('NEXT_PUBLIC_BASE_URL', 'http://localhost:5174')
    pdf_bytes = _generate_cert_pdf(
        full_name=cert['full_name'],
        program=cert['program'],
        score=cert['score'],
        percentage=float(cert['percentage']),
        cert_no=cert['certificate_no'],
        issued_at=cert['issued_at'],
        base_url=base_url,
    )
    return Response(
        pdf_bytes,
        mimetype='application/pdf',
        headers={'Content-Disposition': f'attachment; filename="certificate-{cert_no}.pdf"'}
    )


# ── PDF generation ───────────────────────────────────────────────────────────

def _generate_cert_pdf(full_name, program, score, percentage, cert_no, issued_at, base_url):
    from reportlab.lib.pagesizes import A4, landscape
    from reportlab.lib.colors import HexColor
    from reportlab.pdfgen import canvas
    from reportlab.lib.utils import ImageReader
    import qrcode

    W, H = landscape(A4)
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=landscape(A4))

    BG    = HexColor('#0e0a06')
    BAND  = HexColor('#0d0804')
    GOLD  = HexColor('#d4974a')
    GOLD2 = HexColor('#f0c07a')
    GOLD3 = HexColor('#8c5e22')
    CREAM = HexColor('#ede0cc')
    MUTED = HexColor('#9e8268')
    GREEN = HexColor('#80c99a')
    WHITE = HexColor('#f8f0e4')

    # Background
    c.setFillColor(BG)
    c.rect(0, 0, W, H, fill=1, stroke=0)

    # Outer borders
    c.setStrokeColor(GOLD3)
    c.setLineWidth(2.5)
    c.rect(10, 10, W - 20, H - 20, fill=0, stroke=1)
    c.setLineWidth(0.5)
    c.rect(16, 16, W - 32, H - 32, fill=0, stroke=1)

    # Header band
    c.setFillColor(BAND)
    c.rect(0, H - 68, W, 68, fill=1, stroke=0)
    c.setStrokeColor(GOLD3)
    c.setLineWidth(0.8)
    c.line(16, H - 68, W - 16, H - 68)
    c.setLineWidth(0.25)
    c.line(16, H - 71, W - 16, H - 71)

    # Footer band
    c.setFillColor(BAND)
    c.rect(0, 0, W, 72, fill=1, stroke=0)
    c.setStrokeColor(GOLD3)
    c.setLineWidth(0.8)
    c.line(16, 72, W - 16, 72)
    c.setLineWidth(0.25)
    c.line(16, 75, W - 16, 75)

    # Header text
    c.setFillColor(GOLD2)
    c.setFont('Helvetica-Bold', 13)
    c.drawCentredString(W / 2, H - 28, 'INFINITY M')
    c.setFont('Helvetica', 7.5)
    c.setFillColor(MUTED)
    c.drawCentredString(W / 2, H - 42, 'AI  MARKET  INTELLIGENCE')
    c.setFont('Helvetica', 6)
    c.setFillColor(GOLD3)
    c.drawCentredString(W / 2, H - 55, 'Technology Education Division')

    # Ref no (top right)
    c.setFont('Helvetica', 7)
    c.setFillColor(MUTED)
    c.drawRightString(W - 20, H - 24, f'Ref. No.: {cert_no}')
    if isinstance(issued_at, datetime):
        date_str = issued_at.strftime('%d %B %Y')
    elif hasattr(issued_at, 'strftime'):
        date_str = issued_at.strftime('%d %B %Y')
    else:
        date_str = str(issued_at)[:10]
    c.drawRightString(W - 20, H - 36, f'Date: {date_str}')

    # Content area
    ML, MR = 52, 52
    TW = W - ML - MR
    cx = W / 2
    Y = H - 90

    # Document title
    c.setFillColor(GOLD)
    c.setFont('Helvetica-Bold', 11.5)
    c.drawCentredString(cx, Y, 'LETTER OF INTERNSHIP COMPLETION')
    Y -= 14
    c.setStrokeColor(GOLD3)
    c.setLineWidth(0.5)
    c.line(ML + 50, Y, W - MR - 50, Y)
    Y -= 14

    # Salutation
    c.setFillColor(CREAM)
    c.setFont('Times-Roman', 9.5)
    c.drawString(ML, Y, 'To Whomsoever It May Concern,')
    Y -= 20

    # Paragraph 1
    c.setFont('Times-Roman', 9.5)
    c.setFillColor(CREAM)
    para1 = (
        f'This is to certify that  {full_name},  having been enrolled in the  {program}  internship '
        'program at The Infinity M — AI Market Intelligence, has successfully completed all prescribed requirements '
        'and fulfilled the objectives of the program with commendable proficiency and professional conduct.'
    )
    _wrap_text(c, para1, ML, Y, TW, 9.5, CREAM, {full_name: GOLD2, program: GOLD2})
    Y -= 46

    # Paragraph 2
    para2 = (
        f'During the course of this internship, the candidate engaged with an industry-aligned curriculum '
        f'encompassing Artificial Intelligence, Software Engineering, Data Analysis, Cloud Technologies, and '
        f'modern development methodologies. {full_name.split()[0]} demonstrated consistent dedication, strong '
        f'technical aptitude, and a commendable commitment to professional growth throughout the program.'
    )
    _wrap_text(c, para2, ML, Y, TW, 9.5, CREAM)
    Y -= 46

    # Performance box
    BOX_W, BOX_H = TW - 100, 56
    BOX_X = ML + 50
    BOX_Y = Y - BOX_H

    c.setFillColor(HexColor('#1e1206'))
    c.rect(BOX_X, BOX_Y, BOX_W, BOX_H, fill=1, stroke=0)
    c.setStrokeColor(GOLD3)
    c.setLineWidth(0.7)
    c.rect(BOX_X, BOX_Y, BOX_W, BOX_H, fill=0, stroke=1)

    # Box header row
    c.setFillColor(HexColor('#2a1a0a'))
    c.rect(BOX_X, BOX_Y + BOX_H - 20, BOX_W, 20, fill=1, stroke=0)
    c.setFillColor(GOLD2)
    c.setFont('Helvetica-Bold', 8)
    c.drawCentredString(BOX_X + BOX_W / 2, BOX_Y + BOX_H - 13, 'PERFORMANCE ASSESSMENT SUMMARY')

    # 4 stat columns
    col_w = BOX_W / 4
    grade_str = 'DISTINCTION' if percentage >= 90 else ('MERIT' if percentage >= 80 else 'PASS')
    stats = [
        ('Exam Score', f'{score}/50'),
        ('Percentage', f'{percentage:.1f}%'),
        ('Result', '✓  PASS'),
        ('Grade', grade_str),
    ]
    for i, (label, val) in enumerate(stats):
        col_x = BOX_X + col_w * i
        c.setFillColor(MUTED)
        c.setFont('Helvetica', 6.5)
        c.drawCentredString(col_x + col_w / 2, BOX_Y + 25, label)
        color = GREEN if val in ('✓  PASS', 'PASS', 'MERIT', 'DISTINCTION') else GOLD
        c.setFillColor(color)
        c.setFont('Helvetica-Bold', 9)
        c.drawCentredString(col_x + col_w / 2, BOX_Y + 10, val)
        if i < 3:
            c.setStrokeColor(GOLD3)
            c.setLineWidth(0.3)
            c.line(col_x + col_w, BOX_Y, col_x + col_w, BOX_Y + BOX_H - 20)

    Y = BOX_Y - 16

    # Closing
    c.setFillColor(CREAM)
    c.setFont('Times-Roman', 9.5)
    c.drawString(ML, Y, 'Yours sincerely,')
    Y -= 14

    # Signature lines
    SIG_W = 150
    c.setStrokeColor(GOLD3)
    c.setLineWidth(0.6)
    sig1_x = ML + 10
    sig2_x = W - MR - SIG_W - 10
    c.line(sig1_x, Y, sig1_x + SIG_W, Y)
    c.line(sig2_x, Y, sig2_x + SIG_W, Y)
    Y += 4

    c.setFillColor(WHITE)
    c.setFont('Helvetica-Bold', 9)
    c.drawString(sig1_x, Y + 4, 'Chandan Meher')
    c.drawString(sig2_x, Y + 4, 'Bikash Kumar Agrawal')
    c.setFillColor(MUTED)
    c.setFont('Helvetica', 7)
    c.drawString(sig1_x, Y - 8, 'Founder & CEO')
    c.drawString(sig2_x, Y - 8, 'Co-Founder & CTO')
    c.setFillColor(GOLD3)
    c.setFont('Helvetica', 6)
    c.drawString(sig1_x, Y - 18, 'The Infinity M — AI Market Intelligence')
    c.drawString(sig2_x, Y - 18, 'The Infinity M — AI Market Intelligence')

    # QR code in footer
    verify_url = f'{base_url}/verify/{cert_no}'
    qr = qrcode.QRCode(version=1, box_size=3, border=1,
                       error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(verify_url)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color='#d4974a', back_color='#0d0804')
    qr_buf = io.BytesIO()
    qr_img.save(qr_buf, format='PNG')
    qr_buf.seek(0)

    QR_SZ = 48
    c.drawImage(ImageReader(qr_buf), W - 20 - QR_SZ, 12, width=QR_SZ, height=QR_SZ)
    c.setStrokeColor(GOLD3)
    c.setLineWidth(0.4)
    c.rect(W - 21 - QR_SZ, 11, QR_SZ + 2, QR_SZ + 2, fill=0, stroke=1)
    c.setFillColor(GOLD3)
    c.setFont('Helvetica', 5)
    c.drawCentredString(W - 20 - QR_SZ + QR_SZ / 2, 8, 'SCAN TO VERIFY')

    # Footer columns
    COL_W = (W - 20 - QR_SZ - ML - 20) / 3
    c.setFillColor(GOLD3)
    c.setFont('Helvetica-Bold', 6.5)
    c.drawString(ML, 60, 'CERTIFICATE NO')
    c.setFillColor(GOLD)
    c.setFont('Helvetica-Bold', 9)
    c.drawString(ML, 47, cert_no)
    c.setFillColor(MUTED)
    c.setFont('Helvetica', 6)
    c.drawString(ML, 35, 'Unique Reference Identifier')

    c.setFillColor(GOLD3)
    c.setFont('Helvetica-Bold', 6.5)
    c.drawCentredString(ML + COL_W * 1.5, 60, 'VERIFY ONLINE')
    c.setFillColor(MUTED)
    c.setFont('Helvetica', 6.5)
    c.drawCentredString(ML + COL_W * 1.5, 47, verify_url[:60])
    c.setFont('Helvetica', 6)
    c.drawCentredString(ML + COL_W * 1.5, 35, 'Scan QR code or visit the link above')

    c.setFillColor(GOLD3)
    c.setFont('Helvetica-Bold', 6.5)
    c.drawRightString(ML + COL_W * 3, 60, 'DATE OF ISSUE')
    c.setFillColor(GOLD)
    c.setFont('Helvetica-Bold', 9)
    c.drawRightString(ML + COL_W * 3, 47, date_str)
    c.setFillColor(MUTED)
    c.setFont('Helvetica', 6)
    c.drawRightString(ML + COL_W * 3, 35, 'Official Issue Date')

    # Footer vertical dividers
    for fx in [ML + COL_W, ML + COL_W * 2]:
        c.setStrokeColor(GOLD3)
        c.setLineWidth(0.3)
        c.line(fx, 20, fx, 65)

    c.save()
    buf.seek(0)
    return buf.getvalue()


def _wrap_text(c, text, x, y, width, font_size, color, highlights=None):
    from reportlab.lib.colors import HexColor
    c.setFillColor(color)
    c.setFont('Times-Roman', font_size)
    words = text.split()
    line = ''
    line_h = font_size * 1.5
    for word in words:
        test = line + (' ' if line else '') + word
        if c.stringWidth(test, 'Times-Roman', font_size) <= width:
            line = test
        else:
            c.drawString(x, y, line)
            y -= line_h
            line = word
    if line:
        c.drawString(x, y, line)
