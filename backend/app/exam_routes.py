import os
import json
import random
import string
from functools import wraps

import bcrypt
import jwt
import pymysql
import pymysql.cursors
from flask import Blueprint, request, jsonify, g
from dotenv import load_dotenv

load_dotenv()

exam_bp = Blueprint('exam', __name__)

EXAM_DB = {
    'host': 'localhost',
    'user': 'root',
    'password': os.getenv('DB_PASSWORD', 'Password#5'),
    'database': 'infinitym_exam',
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor,
}

MAIN_DB = {
    'host': 'localhost',
    'user': 'root',
    'password': os.getenv('DB_PASSWORD', 'Password#5'),
    'database': 'infinity',
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor,
}


def get_exam_db():
    return pymysql.connect(**EXAM_DB)


def get_main_db():
    return pymysql.connect(**MAIN_DB)


def _decode_main_token():
    """Decode the main app's Bearer token and return payload or None."""
    auth = request.headers.get('Authorization', '')
    if not auth.startswith('Bearer '):
        return None
    token = auth.split(' ', 1)[1]
    secret = os.getenv('SECRET_KEY') or os.getenv('JWT_SECRET')
    if not secret:
        return None
    try:
        payload = jwt.decode(token, secret, algorithms=['HS256'],
                             options={"verify_sub": False})
        payload['sub'] = int(payload['sub'])
        return payload
    except Exception:
        return None


def _provision_exam_user(main_user_id, email, full_name, role):
    """Ensure a matching record exists in infinitym_exam.users, return exam user id."""
    conn = get_exam_db()
    try:
        with conn.cursor() as cur:
            cur.execute('SELECT id FROM users WHERE email = %s', (email,))
            row = cur.fetchone()
            if row:
                return row['id']
            # Map main app role: admin stays admin, everything else is user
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
            return jsonify({'error': 'Authentication required. Please log in to the main app.'}), 401
        # Fetch full name + email from main DB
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
            main_user['id'], main_user['email'],
            main_user['full_name'], main_user['role']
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
            main_user['id'], main_user['email'],
            main_user['full_name'], main_user['role']
        )
        g.exam_user_id = exam_id
        g.exam_role = 'admin'
        g.main_user = main_user
        return f(*args, **kwargs)
    return decorated


# ── Whoami (replaces separate exam auth) ──────────────────────────────────────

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


# ── Dashboard data ─────────────────────────────────────────────────────────────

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
            'certificate': {'certificate_no': cert['certificate_no'],
                            'issued_at': cert['issued_at'].isoformat()} if cert else None,
            'can_attempt': can_attempt,
            'attempts_left': max(0, cfg['max_attempts'] - len(attempts)),
        })
    finally:
        conn.close()


# ── Exam flow ──────────────────────────────────────────────────────────────────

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

            n = cfg['questions_per_exam']
            # Distribute evenly: basic ~34%, intermediate ~33%, advanced ~33%
            n_basic = (n + 2) // 3
            n_inter = (n + 1) // 3
            n_adv   = n - n_basic - n_inter
            question_ids = []
            for level, count in [('basic', n_basic), ('intermediate', n_inter), ('advanced', n_adv)]:
                cur.execute(
                    'SELECT id FROM questions WHERE level = %s AND is_active = 1 ORDER BY RAND() LIMIT %s',
                    (level, count)
                )
                question_ids.extend([r['id'] for r in cur.fetchall()])
            # Fill any shortfall from whichever level has extras
            if len(question_ids) < n:
                got = set(question_ids)
                fmt2 = ','.join(['%s'] * len(got)) if got else '0'
                cur.execute(
                    f'SELECT id FROM questions WHERE is_active=1 AND id NOT IN ({fmt2}) ORDER BY RAND() LIMIT %s',
                    (*got, n - len(question_ids))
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
            total = len(question_ids)  # actual questions in this attempt
            percentage = round((score / total) * 100, 2) if total else 0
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
                        'INSERT INTO certificates (certificate_no, user_id, attempt_id) VALUES (%s,%s,%s)',
                        (cert_no, user_id, attempt_id)
                    )
                    conn.commit()
                except Exception:
                    cert_no = None

        return jsonify({'score': score, 'percentage': percentage, 'passed': bool(passed),
                        'total': total, 'certificate_no': cert_no})
    finally:
        conn.close()


# ── Admin routes ───────────────────────────────────────────────────────────────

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
            'settings': settings,
            'recent_submissions': recent,
        })
    finally:
        conn.close()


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
                 data['option_d'], data['correct_option'], data['level'])
            )
            conn.commit()
        return jsonify({'ok': True, 'id': cur.lastrowid})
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
