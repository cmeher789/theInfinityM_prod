# The Infinity M — Deep Implementation Flow

> A complete reference for how every part of the system is built, wired together, and behaves at runtime.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Repository Structure](#2-repository-structure)
3. [Database Design](#3-database-design)
4. [Backend Architecture](#4-backend-architecture)
5. [Authentication System](#5-authentication-system)
6. [Main API Routes](#6-main-api-routes)
7. [Exam Portal API](#7-exam-portal-api)
8. [Frontend Architecture](#8-frontend-architecture)
9. [Routing & Navigation](#9-routing--navigation)
10. [Component Deep Dives](#10-component-deep-dives)
11. [Exam Portal UI Flow](#11-exam-portal-ui-flow)
12. [Certificate PDF Generation](#12-certificate-pdf-generation)
13. [Admin Panel Implementation](#13-admin-panel-implementation)
14. [Data Flow Diagrams](#14-data-flow-diagrams)
15. [Design System & Theming](#15-design-system--theming)
16. [Environment & Configuration](#16-environment--configuration)
17. [Running & Building](#17-running--building)

---

## 1. System Overview

The Infinity M is a monorepo containing a **Flask Python backend** and a **React/Vite frontend**. It is two products in one:

- **Product Directory** — a public-facing SaaS/tool listing site with ratings, click tracking, and a contact form
- **Exam & Internship Portal** — a certification exam platform where registered interns take MCQ tests, submit internship task work, and receive a downloadable PDF certificate on passing

Both share a single login system. One JWT token unlocks everything.

```
Browser (port 5174, Vite)
      │
      │ /api/* → proxy →
      ▼
Flask (port 5000)
      │
      ├── infinity DB (MySQL)        — users, products, transactions, feedback, contact
      └── infinitym_exam DB (MySQL) — exam users, questions, attempts, certs, tasks
```

---

## 2. Repository Structure

```
theInfinityM_prod/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py        Flask factory, blueprint registration, DB init
│   │   ├── models.py          SQLAlchemy ORM for `infinity` DB
│   │   ├── routes.py          Blueprint: api_bp  →  /api
│   │   ├── exam_routes.py     Blueprint: exam_bp →  /api/exam  (raw PyMySQL)
│   │   └── utils.py           bcrypt + JWT helpers
│   ├── run.py                 `python run.py` to start Flask
│   ├── requirements.txt       All Python deps including reportlab, qrcode, Pillow
│   └── .env                   DB creds + SECRET_KEY
│
├── frontend/
│   ├── index.html             Vite entry point
│   ├── vite.config.js         Port 5174, proxy /api → 5000
│   ├── package.json           React, MUI, React Router, axios
│   └── src/
│       ├── App.jsx            Root BrowserRouter + MUI ThemeProvider
│       ├── components/
│       │   ├── Header.jsx     Sticky AppBar; reads token from localStorage
│       │   └── Footer.jsx     Site footer
│       ├── pages/
│       │   ├── Home.jsx       Product directory, feedback, contact
│       │   ├── SignIn.jsx     Login form → POST /api/auth/login
│       │   ├── SignUp.jsx     Register form → POST /api/auth/signup
│       │   ├── Dashboard.jsx  User profile + main stats
│       │   ├── DashboardLayout.jsx  Persistent sidebar + <Outlet>
│       │   ├── ExamPortal.jsx  Auth gate + nested exam routes
│       │   └── ExamVerify.jsx  Public cert verify (no header)
│       └── exam/
│           ├── ExamContext.jsx      React Context: examApi() helper
│           ├── ExamDashboard.jsx    User home: stats + attempt history
│           ├── ExamTake.jsx         Live exam: timer, questions, autosave
│           ├── ExamResult.jsx       Score display + cert download
│           ├── ExamInternships.jsx  Task list + submit dialog
│           └── ExamAdmin.jsx        Admin panel (4 tabs)
│
├── database/
│   ├── seed_main.sql          Creates + seeds `infinity` DB
│   ├── seed_exam.sql          Creates + seeds `infinitym_exam` DB (50 MCQs)
│   └── migrate.sql            ALTER TABLE scripts for existing installs
│
├── docs/
├── SETUP.md
├── FLOW.md                    Quick reference
└── DEEP_FLOW.md               This file
```

---

## 3. Database Design

### 3.1 `infinity` Database (SQLAlchemy ORM)

Managed via Flask-SQLAlchemy. Tables are created automatically on startup via `db.create_all()`.

#### `users`
```sql
id            INT PK AUTO_INCREMENT
email         VARCHAR(255) UNIQUE NOT NULL
password_hash VARCHAR(255) NOT NULL          -- bcrypt hash
role          VARCHAR(50) DEFAULT 'visitor'  -- 'visitor' or 'admin'
full_name     VARCHAR(255)
gender        VARCHAR(50)
dob           VARCHAR(50)                    -- stored as string e.g. "2000-01-01"
created_at    DATETIME
updated_at    DATETIME
```

#### `products`
```sql
id          INT PK
name        VARCHAR(255) NOT NULL
description TEXT
category    VARCHAR(100) NOT NULL
website_url VARCHAR(512) NOT NULL
image_url   VARCHAR(512)
price       FLOAT                            -- NULL = free listing
click_count INT DEFAULT 0                   -- incremented per click event
created_at  DATETIME
updated_at  DATETIME
```

#### `transactions`
```sql
id              INT PK
user_id         FK → users.id
product_id      FK → products.id
amount          FLOAT
payment_status  VARCHAR(50)                  -- pending / success / failed
payment_gateway VARCHAR(50)                  -- phonepe / razorpay
created_at      DATETIME
```

#### `contact_messages`
```sql
id        INT PK
name      VARCHAR(255)
email     VARCHAR(255)
subject   VARCHAR(255)
message   TEXT
created_at DATETIME
```

#### `user_feedbacks`
```sql
id        INT PK
user_id   FK → users.id (nullable — anonymous allowed)
name      VARCHAR(255)
rating    INT (1–5)
feedback  TEXT
created_at DATETIME
```

---

### 3.2 `infinitym_exam` Database (Raw PyMySQL)

Created and seeded manually via `database/seed_exam.sql`. Accessed with direct PyMySQL connections (not SQLAlchemy) using `pymysql.cursors.DictCursor` so every row is a dict.

#### `users`
```sql
id            INT PK AUTO_INCREMENT
full_name     VARCHAR(120) NOT NULL
email         VARCHAR(120) UNIQUE NOT NULL
phone         VARCHAR(20) DEFAULT ''
password_hash VARCHAR(255) NOT NULL   -- dummy hash (login via main app JWT only)
program       VARCHAR(120) DEFAULT '' -- set to 'The Infinity M' on auto-provision
role          ENUM('user','admin') DEFAULT 'user'
created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
```

> Auto-provisioned: when a main-app user first hits any `/api/exam/*` route, their email is looked up here. If not found, a new row is inserted with a random bcrypt hash as the password (they never use it — login is via main JWT).

#### `questions`
```sql
id             INT PK
question       TEXT NOT NULL
option_a       VARCHAR(255)
option_b       VARCHAR(255)
option_c       VARCHAR(255)
option_d       VARCHAR(255)
correct_option CHAR(1) NOT NULL     -- 'A', 'B', 'C', or 'D'
level          ENUM('basic','intermediate','advanced') DEFAULT 'basic'
is_active      TINYINT(1) DEFAULT 1
```

Seeded with 50 questions: 17 basic, 17 intermediate, 16 advanced (web, JavaScript, Python, DB, cloud).

#### `settings` (single row, id=1)
```sql
id                    INT PK
exam_duration_minutes INT DEFAULT 60
pass_percentage       DECIMAL(5,2) DEFAULT 75.00
questions_per_exam    INT DEFAULT 50
max_attempts          INT DEFAULT 3
```

> Admin can update these via `PUT /api/exam/admin/settings`.

#### `exam_attempts`
```sql
id           INT PK AUTO_INCREMENT
user_id      FK → users.id
question_ids JSON      -- ordered list of question IDs for this attempt e.g. [12,5,33,...]
answers      JSON      -- map of { "question_id": "A" } updated on save + submit
score        INT       -- set on submit
percentage   DECIMAL(5,2)
passed       TINYINT(1) DEFAULT 0
started_at   DATETIME DEFAULT CURRENT_TIMESTAMP
submitted_at DATETIME  -- NULL = in progress
```

#### `certificates`
```sql
id             INT PK
certificate_no VARCHAR(60) UNIQUE NOT NULL   -- format: IM-XXXXXXXXXX (10 alphanumeric)
user_id        FK → users.id
attempt_id     FK → exam_attempts.id
status         ENUM('pending','approved','rejected') DEFAULT 'approved'
issued_at      DATETIME DEFAULT CURRENT_TIMESTAMP
approved_at    DATETIME
admin_note     TEXT                          -- set on rejection
```

> Auto-issued immediately when `passed=1` on submit. Status starts as `'approved'`. Admin can approve/reject after.

#### `internship_tasks`
```sql
id           INT PK
title        VARCHAR(255) NOT NULL
description  TEXT
instructions TEXT
resources    TEXT          -- links, reading material
deadline     DATE
assigned_to  VARCHAR(50) DEFAULT 'all'
is_active    TINYINT(1) DEFAULT 1
created_at   DATETIME
```

#### `task_submissions`
```sql
id             INT PK
task_id        FK → internship_tasks.id
user_id        FK → users.id
answer         LONGTEXT      -- submission text / written work
link           VARCHAR(500)  -- GitHub / Drive / Portfolio URL
status         ENUM('pending','approved','needs_revision','rejected') DEFAULT 'pending'
admin_feedback TEXT
reviewed_at    DATETIME
submitted_at   DATETIME DEFAULT CURRENT_TIMESTAMP
```

> A user can re-submit (UPDATE) an existing row. Status resets to `'pending'` on resubmit.

---

## 4. Backend Architecture

### 4.1 Flask App Factory (`app/__init__.py`)

```python
def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')   # required, raises RuntimeError if missing

    db.init_app(app)
    migrate.init_app(app, db)

    with app.app_context():
        db.create_all()     # auto-create infinity DB tables on every startup

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(api_bp,  url_prefix='/api')       # routes.py
    app.register_blueprint(exam_bp, url_prefix='/api/exam')  # exam_routes.py
```

**Two blueprints, two database strategies:**

| Blueprint | File | DB Access | Why |
|---|---|---|---|
| `api_bp` | `routes.py` | SQLAlchemy ORM | Main app CRUD — model relationships, migrations |
| `exam_bp` | `exam_routes.py` | Raw PyMySQL | Exam DB lives in a separate schema; direct control |

### 4.2 Two Database Connections in Exam Routes

```python
EXAM_DB = { 'host': 'localhost', 'database': 'infinitym_exam', ... }
MAIN_DB = { 'host': 'localhost', 'database': 'infinity', ... }

def get_exam_db(): return pymysql.connect(**EXAM_DB)
def get_main_db(): return pymysql.connect(**MAIN_DB)
```

Every route that needs DB access opens a connection, uses it, and closes it in a `try/finally` block. No connection pooling — suitable for low-traffic; upgrade to `DBUtils.PooledDB` for production.

### 4.3 Password Hashing (`utils.py`)

```python
import bcrypt

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))
```

bcrypt is used for all user passwords. The exam DB stores a dummy random bcrypt hash for auto-provisioned users (they never log in with it).

---

## 5. Authentication System

### 5.1 JWT Generation (`utils.py`)

```python
def generate_jwt(user_id: int, role: str) -> str:
    payload = {
        'sub': str(user_id),    # string because JWT spec says sub is string
        'role': role,           # 'visitor' or 'admin'
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(seconds=JWT_EXP_DELTA_SECONDS)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm='HS256')
```

Default expiry: `3600` seconds (1 hour). Override with `JWT_EXP_DELTA_SECONDS` env var.

### 5.2 JWT Decoding

**Main app routes** use `decode_jwt()` from utils.py:
```python
def decode_jwt(token):
    payload = jwt.decode(token, secret, algorithms=['HS256'], options={"verify_sub": False})
    payload['sub'] = int(payload['sub'])   # normalize sub back to int for DB queries
    return payload  # returns None on any exception
```

**Exam routes** use `_decode_main_token()` defined in exam_routes.py — identical logic but inline, reading `SECRET_KEY` or `JWT_SECRET` env var.

### 5.3 Auth Decorators (Exam Routes)

**`@exam_login_required`** — any registered user:
```
1. Decode JWT from Authorization header
2. Look up user in `infinity.users` by sub (user_id)
3. If not found → 401
4. Call _provision_exam_user() → upsert into infinitym_exam.users
5. Set g.exam_user_id, g.exam_role, g.main_user
6. Call wrapped route function
```

**`@exam_admin_required`** — admin only:
```
Same as above, but step 1 also checks payload['role'] == 'admin'
If not admin → 403
```

### 5.4 Token Storage (Frontend)

- Stored in `localStorage` under key `"token"`
- Read by `Header.jsx` synchronously on every render (no React state — just `localStorage.getItem('token')`)
- Read by `ExamContext.jsx` on every API call: `Authorization: Bearer <token>`
- Read by `DashboardLayout.jsx` once in `useEffect` to decode admin role
- **No expiry check on frontend** — Header shows "Log Out" if token exists even if expired; ExamPortal catches 401 responses and shows "Please sign in"

### 5.5 Logout

Header.jsx `handleLogout()`:
```javascript
localStorage.removeItem('token');
navigate('/signin');
```

No server-side session invalidation (stateless JWT). Token becomes unusable after expiry.

---

## 6. Main API Routes (`/api`)

### Auth Endpoints

#### `POST /api/auth/signup`
```
Body: { email, password, role?, full_name?, gender?, dob? }
1. Check email not already in users table
2. hash_password(password)
3. INSERT into users
4. generate_jwt(user.id, user.role)
← 201 { message, token }
```

#### `POST /api/auth/login`
```
Body: { email, password }
1. Look up user by email
2. verify_password(password, user.password_hash)
3. generate_jwt(user.id, user.role)
← 200 { message, token }
← 401 { error: 'Invalid credentials' } on mismatch
```

#### `GET /api/auth/profile`
```
Header: Authorization: Bearer <token>
1. decode_jwt(token) → get user_id
2. Return: { id, email, role, full_name, gender, dob, created_at }
```

#### `PUT /api/auth/profile`
```
Same auth. Body: { full_name?, gender?, dob?, email? }
Updates only the provided fields. Checks email uniqueness if changing it.
← 200 { message, user }
```

### Product Endpoints

| Method | Endpoint | Auth | Behaviour |
|---|---|---|---|
| `GET` | `/api/products` | None | Returns all, optional `?category=` filter |
| `POST` | `/api/products` | Admin JWT | Creates product |
| `PUT` | `/api/products/:id` | Admin JWT | Updates any field |
| `DELETE` | `/api/products/:id` | Admin JWT | Hard delete |
| `POST` | `/api/products/:id/click` | None | `click_count += 1` |

### Other Endpoints

#### `POST /api/contact`
Saves name, email, subject, message to `contact_messages`. Validates that name, email, message are non-empty.

#### `POST /api/feedback`
Saves a rating (1–5) + text. If JWT provided, links to user and auto-fills name from profile. Anonymous OK.

#### `GET /api/feedback`
Returns last 6 feedbacks ordered by `created_at DESC`. Used by the Home page testimonials section.

---

## 7. Exam Portal API (`/api/exam`)

### 7.1 User Provisioning Bridge

The bridge between the two DBs is transparent to the frontend. The same JWT token works everywhere.

```
Any /api/exam/* request with valid JWT
        │
        ▼ exam_login_required decorator
1. Decode JWT → user_id (int)
2. SELECT from infinity.users WHERE id = user_id
        │ not found → 401
        ▼
3. SELECT from infinitym_exam.users WHERE email = main_user.email
        │ exists → return existing id
        │ not found →
        ▼
4. INSERT INTO infinitym_exam.users
   (full_name, email, phone, password_hash, program, role)
   VALUES (main_user.full_name, main_user.email, '', random_bcrypt, 'The Infinity M', mapped_role)
        │
        ▼
5. g.exam_user_id = exam_user.id
   g.exam_role = 'admin' if main_user.role == 'admin' else 'user'
   g.main_user = main_user dict
```

### 7.2 Exam Flow in Detail

#### Step 1 — `GET /api/exam/me`
Called first when ExamPortal mounts. Triggers provisioning. Returns exam user record (id, full_name, email, program, role).

#### Step 2 — `GET /api/exam/dashboard`
Returns:
```json
{
  "user": { "id", "full_name", "email", "program" },
  "settings": { "exam_duration_minutes", "pass_percentage", "questions_per_exam", "max_attempts" },
  "attempts": [ { "id", "score", "percentage", "passed", "started_at", "submitted_at" }, ... ],
  "passed_attempt": { ... } or null,
  "certificate": { "certificate_no", "issued_at", "status" } or null,
  "can_attempt": true/false,
  "attempts_left": 2
}
```
`can_attempt` = `len(attempts) < max_attempts AND not passed_attempt`

#### Step 3 — `POST /api/exam/start`
```
1. Check role is 'user' (admins blocked)
2. Check for in-progress attempt (submitted_at IS NULL) → return existing attemptId
3. Check attempts count < max_attempts
4. Check no passed attempt
5. Random question selection:
   - SELECT 7 from questions WHERE level='basic' AND is_active=1 ORDER BY RAND()
   - SELECT 7 from questions WHERE level='intermediate' AND is_active=1 ORDER BY RAND()
   - SELECT 6 from questions WHERE level='advanced' AND is_active=1 ORDER BY RAND()
   - Combine → shuffle → store as JSON in question_ids
6. INSERT INTO exam_attempts (user_id, question_ids)
← { attemptId: 42 }
```

#### Step 4 — `GET /api/exam/questions?attemptId=42`
```
1. Verify attempt belongs to this user and is not submitted
2. Load question_ids JSON from attempt
3. SELECT id, question, option_a..d FROM questions WHERE id IN (...)
   (correct_option NOT returned — answer key stays server-side)
4. Reconstruct in original question_ids order
5. Load saved answers JSON (partial saves)
6. Load exam_duration_minutes from settings
← {
    questions: [...],
    duration: 60,
    startedAt: "2026-01-01T10:00:00",
    savedAnswers: { "12": "B", "5": "A", ... }
  }
```

#### Step 5 — `POST /api/exam/save` (called every 30 seconds)
```
Body: { attemptId, answers: { "qid": "X", ... } }
1. Verify attempt is in-progress for this user
2. UPDATE exam_attempts SET answers = JSON WHERE id = attemptId
← { ok: true }
```

#### Step 6 — `POST /api/exam/submit`
```
Body: { attemptId, answers: { "qid": "X", ... } }
1. Verify attempt is in-progress for this user
2. Load question_ids from attempt
3. SELECT correct_option from questions WHERE id IN (...)
4. For each question_id: compare answers[str(qid)] to correct_option
   score = count of correct matches
5. percentage = round((score / questions_per_exam) * 100, 2)
6. passed = 1 if percentage >= pass_percentage else 0
7. UPDATE exam_attempts SET answers, score, percentage, passed, submitted_at=NOW()
8. If passed:
   cert_no = 'IM-' + 10 random uppercase alphanumeric chars
   INSERT INTO certificates (cert_no, user_id, attempt_id, status='approved')
← {
    score: 38,
    percentage: 76.0,
    passed: true,
    total: 50,
    certificate_no: "IM-A3B9XK27PQ"
  }
```

### 7.3 Internship Task Flow

#### `GET /api/exam/internships`
```sql
SELECT t.*,
  (SELECT id FROM task_submissions s WHERE s.task_id = t.id AND s.user_id = ? LIMIT 1) AS my_submission_id,
  (SELECT status FROM task_submissions s WHERE s.task_id = t.id AND s.user_id = ? LIMIT 1) AS my_status
FROM internship_tasks t
WHERE t.is_active = 1
ORDER BY t.created_at DESC
```
Each task includes the user's own submission status (`null` if not submitted yet).

#### `POST /api/exam/internships/:id/submit`
```
Body: { submission_text, submission_url }
1. Verify task exists and is_active
2. If existing submission → UPDATE (resubmit, status reset to 'pending')
   Else → INSERT
← { ok: true }
```

Note: Frontend sends `submission_text` and `submission_url` as field names. Backend maps them to DB columns `answer` and `link`.

### 7.4 Certificate Verify & Download

#### `GET /api/exam/certificate/verify/:certNo` (PUBLIC — no auth)
```sql
SELECT c.certificate_no, c.status, c.issued_at,
       u.full_name, u.program,
       a.score, a.percentage
FROM certificates c
JOIN users u ON u.id = c.user_id
JOIN exam_attempts a ON a.id = c.attempt_id
WHERE c.certificate_no = ?
```
Returns 404 if not found.

#### `GET /api/exam/certificate/download/:certNo` (requires JWT)
```
1. Find certificate for this user and certNo
   (Admin can download any certificate)
2. Generate PDF bytes via _generate_cert_pdf()
← Response(pdf_bytes, mimetype='application/pdf',
           Content-Disposition: attachment; filename="certificate-IM-XXXXX.pdf")
```

---

## 8. Frontend Architecture

### 8.1 Entry Point (`App.jsx`)

```jsx
<ThemeProvider theme={darkTheme}>      // MUI dark theme globally
  <CssBaseline />                       // CSS reset
  <Router>                              // BrowserRouter
    <Routes>
      <Route path="/verify/:certNo" element={<ExamVerify />} />
      {/* Standalone — no Header/Footer */}

      <Route path="*" element={
        <Box>
          <Header />                    // Sticky AppBar
          <Box sx={{ flexGrow: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="exam/*" element={<ExamPortal />} />
              </Route>
            </Routes>
          </Box>
          <Footer />
        </Box>
      } />
    </Routes>
  </Router>
</ThemeProvider>
```

**Two route trees.** `/verify/:certNo` renders outside the main layout wrapper, so it has no Header, no Footer — a pure full-page standalone card. Everything else gets Header + Footer.

### 8.2 MUI Dark Theme

```javascript
createTheme({
  palette: {
    mode: 'dark',
    primary:    { main: '#38bdf8' },     // sky blue
    secondary:  { main: '#a78bfa' },     // purple
    background: { default: '#0b0f19', paper: '#1e293b' },
    text:       { primary: '#f8fafc', secondary: '#94a3b8' },
  },
  typography: {
    fontFamily: '"Inter", "Outfit", "Roboto", sans-serif',
    h2/h4/h5:   '"Outfit", sans-serif',  // display font for headings
  },
  components: {
    MuiButton: { borderRadius: '8px', textTransform: 'none', fontWeight: 600 },
    MuiCard:   { border: '1px solid #334155', borderRadius: '16px' },
  }
})
```

The exam portal uses a **separate warm gold palette** (`#d4974a`, `#f0c07a`, `#9e8268`) defined as local constants in each exam component (prefix `C`). This creates a visual distinction between the main app (cool blue) and the exam portal (warm gold).

### 8.3 ExamContext (`exam/ExamContext.jsx`)

A thin React Context that provides `examApi` — a pre-authorized axios call factory:

```javascript
const examApi = useCallback((config) => {
  const token = localStorage.getItem('token');
  return axios({
    ...config,
    headers: { ...config.headers, Authorization: token ? `Bearer ${token}` : '' }
  });
}, []);
```

Every exam component calls `const { examApi } = useExam()` and uses it instead of raw axios. This ensures the Authorization header is always attached without each component having to manage tokens.

`ExamProvider` wraps `ExamPortalInner` inside `ExamPortal.jsx`, so all exam sub-components have access.

---

## 9. Routing & Navigation

### 9.1 URL Tree

```
/                          → Home (product directory)
/signin                    → SignIn
/signup                    → SignUp
/verify/:certNo            → ExamVerify (no shell)

/dashboard                 → DashboardLayout (shell)
  /                        →   index → Dashboard (profile + main stats)
  /exam                    →   ExamPortal
    /                      →     index → ExamDashboard (or ExamAdmin if admin)
    /take                  →     ExamTake
    /result                →     ExamResult (reads query params)
    /internships           →     ExamInternships
    /admin                 →     ExamAdmin
```

### 9.2 DashboardLayout (`pages/DashboardLayout.jsx`)

The layout component renders a **permanent sidebar on desktop (≥md, 900px)** and a **temporary drawer on mobile**.

```
Breakpoint detection:
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
                                                          ↑ 900px

Desktop: <Drawer variant="permanent">    — always visible, 240px wide
Mobile:  <Drawer variant="temporary">   — slides in from left on hamburger tap
         + <IconButton> fixed at top:70, left:12 (the ☰ button)
```

Sidebar navigation items:
```javascript
const NAV_ITEMS = [
  { label: 'Dashboard',         path: '/dashboard'            },
  { label: 'Exam Portal',       path: '/dashboard/exam'       },
  { label: 'Internship Tasks',  path: '/dashboard/exam/internships' },
  // only if isAdmin:
  { label: 'Admin Panel',       path: '/dashboard/exam/admin' },
];
```

Admin detection: JWT decoded client-side with `atob(token.split('.')[1])` — no server call.

Active item highlight: `location.pathname === path` (exact for `/dashboard` and `/dashboard/exam`, `startsWith` for others).

The sidebar drawer has `top: 64px` to sit below the fixed 64px AppBar.

`<Outlet />` renders the matched child route next to the sidebar.

### 9.3 ExamPortal Auth Gate (`pages/ExamPortal.jsx`)

```
Mount → check localStorage for token
      │ no token → show "Please sign in" + Sign In button
      │
      ▼ token exists
Call GET /api/exam/me
      │ 401 → setStatus('unauth') → show sign in prompt
      │ success → setUserRole(r.data.role)
      │
      ▼ status === 'ok'
Render nested Routes:
  index → userRole === 'admin' ? <ExamAdmin /> : <ExamDashboard />
  /take → <ExamTake />
  /result → <ExamResult />
  /internships → <ExamInternships />
  /admin → <ExamAdmin />
```

The `me` call also **auto-provisions** the user in the exam DB (via `exam_login_required` decorator). First visit creates the exam user silently.

---

## 10. Component Deep Dives

### 10.1 `Header.jsx`

- Reads `localStorage.getItem('token')` **synchronously** on every render (no React state)
- If token exists: shows "Dashboard" link + "Log Out" button
- If no token: shows "Sign In" + "Sign Up" buttons
- **Does NOT validate token expiry** — only checks existence
- Logout: `localStorage.removeItem('token')` + `navigate('/signin')`

### 10.2 `SignIn.jsx`

```
Controlled form: useState({ email: '', password: '' })
onChange → setForm({ ...form, [e.target.name]: e.target.value })
onSubmit → POST /api/auth/login → store token → navigate('/dashboard')
Error state shown as MUI <Alert severity="error">
```

MUI TextField is a **controlled input** using React state. Programmatic DOM manipulation (setting `.value` directly) does NOT update React state — the component ignores it.

### 10.3 `Dashboard.jsx`

Calls `GET /api/auth/profile` with the stored JWT. Displays full_name, email, gender, dob in a card. Shows platform stats (total products, click count, user role) using `GET /api/products`. Shows an "Edit Profile" dialog using `PUT /api/auth/profile`.

### 10.4 `ExamDashboard.jsx`

Calls `GET /api/exam/dashboard` on mount. Renders:
- 4 stat tiles: Attempts Used, Pass Score, Questions, Duration
- Certificate banner if cert exists (with cert number)
- "Start Exam" CTA card if `can_attempt && !passed_attempt`
- "Max attempts reached" alert if !can_attempt && !passed
- Attempt history list with LinearProgress bars showing percentage, PASSED/FAILED chips

---

## 11. Exam Portal UI Flow

### 11.1 Starting and Taking the Exam (`ExamTake.jsx`)

```
Mount:
  POST /api/exam/start → attemptId
  GET  /api/exam/questions?attemptId=X → questions[], duration, startedAt, savedAnswers

Timer setup:
  elapsed = Date.now() - new Date(startedAt)
  timeLeft = duration * 60 - elapsed  (in seconds)
  → ensures timer is accurate even if page refreshed mid-exam

setInterval every 1s:
  timeLeft -= 1
  if timeLeft <= 0: submitExam(answers, attemptId)   (auto-submit on timeout)

Auto-save (setInterval every 30s):
  POST /api/exam/save { attemptId, answers }

UI structure:
  Top bar: Question X of Y | Answered A/Y | Time MM:SS (red if < 5 min)
  Progress bar: filled = answered/total * 100%
  Question card: question text + 4 clickable option rows
  Bottom nav: ← Previous | quick-nav grid (1-20 numbered squares) | Next → / Submit
```

**Quick-nav grid:** 20 small squares, each numbered. Gold fill = current, dimmed gold = answered, dark = unanswered. Click to jump directly.

**Answer selection:** `setAnswers(prev => ({ ...prev, [String(q.id)]: opt }))` — answers stored as `{ "questionId": "A" }` map.

**Submit flow:** Calls `POST /api/exam/submit`. On success, navigates to:
```
/dashboard/exam/result?score=38&total=50&passed=true&cert=IM-A3B9XK27PQ
```
All result data passed as URL query params (no shared state).

### 11.2 Result Page (`ExamResult.jsx`)

Reads query params via `useSearchParams()`:
- `score`, `total`, `passed` (string "true"/"false"), `cert`
- Derives `percentage = (score/total * 100).toFixed(1)`

UI:
- Passed: Trophy icon, "Congratulations!", green circular progress ring
- Failed: Cancel icon, "Not Passed", red circular progress ring
- Score ring: `<CircularProgress variant="determinate" value={percentage}>`
- Certificate number display (gold, letter-spaced)
- "Back to Dashboard" button
- "Download Certificate" button (only if passed && cert exists)

**Certificate download implementation:**
```javascript
const r = await examApi({
  method: 'GET',
  url: `/api/exam/certificate/download/${cert}`,
  responseType: 'blob'    // ← important: tells axios to get binary data
});
const url = URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' }));
const a = document.createElement('a');
a.href = url;
a.download = `certificate-${cert}.pdf`;
a.click();
URL.revokeObjectURL(url);  // clean up memory
```

### 11.3 Internship Tasks (`ExamInternships.jsx`)

**Task card design:** Collapsible accordion. Click header → Collapse in/out shows description, instructions, resources.

**Status badge mapping:**
```javascript
const STATUS_MAP = {
  pending:        { label: 'Under Review',  color: 'warning' },
  approved:       { label: 'Approved',      color: 'success' },
  needs_revision: { label: 'Needs Revision', color: 'info'   },
  rejected:       { label: 'Rejected',      color: 'error'   },
};
```

**Submit/Resubmit dialog:** MUI `<Dialog>` with two fields — text area and URL input. Sends `{ submission_text, submission_url }` to backend. If task already has a submission, button says "Resubmit" instead of "Submit Work". On success, task list refreshes via `fetchTasks()`.

---

## 12. Certificate PDF Generation

The PDF is generated entirely on the Flask backend using **ReportLab** (Python). No frontend rendering.

### Design Layout (A4 Landscape = 841.89 × 595.28 pt)

```
┌─────────────────────────────────────────────────────────────────────┐
│  ┌─ GOLD OUTER BORDER ─────────────────────────────────────────────┐ │
│  │                                                                   │ │
│  │  ┌─ HEADER BAND (dark, 68pt high) ───────────────────────────┐  │ │
│  │  │   INFINITY M (centered, gold)   │   Ref.No + Date (right) │  │ │
│  │  │   AI MARKET INTELLIGENCE        │                          │  │ │
│  │  └────────────────────────────────────────────────────────────┘  │ │
│  │                                                                   │ │
│  │  LETTER OF INTERNSHIP COMPLETION (centered, gold)                │ │
│  │  ─────────────────────── divider ──────────────────────────      │ │
│  │  To Whomsoever It May Concern,                                   │ │
│  │                                                                   │ │
│  │  [Paragraph 1 — certifies completion, full_name + program bold] │ │
│  │  [Paragraph 2 — curriculum description, first name used]        │ │
│  │                                                                   │ │
│  │  ┌─ PERFORMANCE BOX ─────────────────────────────────────────┐  │ │
│  │  │ PERFORMANCE ASSESSMENT SUMMARY (header row, dark)         │  │ │
│  │  │  Exam Score │ Percentage │ Result │ Grade                 │  │ │
│  │  │  38/50      │   76.0%    │ ✓ PASS │ PASS                 │  │ │
│  │  └────────────────────────────────────────────────────────────┘  │ │
│  │                                                                   │ │
│  │  Yours sincerely,                                                │ │
│  │  ──────────────      ──────────────────────                      │ │
│  │  Chandan Meher       Bikash Kumar Agrawal                        │ │
│  │  Founder & CEO       Co-Founder & CTO                           │ │
│  │                                                                   │ │
│  │  ┌─ FOOTER BAND ──────────────────────────────────────── [QR] ┐  │ │
│  │  │ CERT NO   │   VERIFY ONLINE (URL)   │  DATE OF ISSUE  │    │  │ │
│  │  └────────────────────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

### Color Palette
```python
BG    = '#0e0a06'   # near-black background
BAND  = '#0d0804'   # slightly darker for bands
GOLD  = '#d4974a'   # primary gold
GOLD2 = '#f0c07a'   # lighter gold for headings
GOLD3 = '#8c5e22'   # darker gold for borders/captions
CREAM = '#ede0cc'   # body text
MUTED = '#9e8268'   # secondary labels
GREEN = '#80c99a'   # PASS result
WHITE = '#f8f0e4'   # signature names
```

### QR Code
Generated with `qrcode` library, pointing to `{base_url}/verify/{cert_no}`:
```python
qr = qrcode.QRCode(version=1, box_size=3, border=1, error_correction=ERROR_CORRECT_M)
qr.add_data(f'{base_url}/verify/{cert_no}')
qr_img = qr.make_image(fill_color='#d4974a', back_color='#0d0804')
```
Gold dots on dark background, 48×48pt in footer.

### Grade Logic
```python
grade = 'DISTINCTION' if percentage >= 90 else ('MERIT' if percentage >= 80 else 'PASS')
```

### Text Wrapping
Custom `_wrap_text()` function handles paragraph layout since ReportLab's low-level canvas API doesn't do it automatically:
```python
def _wrap_text(c, text, x, y, width, font_size, color, highlights=None):
    words = text.split()
    line = ''
    for word in words:
        if c.stringWidth(line + ' ' + word, 'Times-Roman', font_size) <= width:
            line += ' ' + word
        else:
            c.drawString(x, y, line)
            y -= font_size * 1.5
            line = word
    c.drawString(x, y, line)   # flush last line
```

The `highlights` parameter is intended for bold/colored sub-words (e.g., recipient name in gold) — currently passed but highlighting is approximated.

---

## 13. Admin Panel Implementation

### 13.1 Structure (`ExamAdmin.jsx`)

Single component, 490 lines. State management:

```javascript
const [tab, setTab] = useState(0);        // 0=Questions, 1=Submissions, 2=Certs, 3=Internships
const [stats, setStats] = useState(null);
const [questions, setQuestions] = useState([]);
const [submissions, setSubmissions] = useState([]);
const [certs, setCerts] = useState([]);
const [internships, setInternships] = useState([]);

// Dialog states
const [qDialog, setQDialog] = useState(false);  // question add/edit dialog
const [tDialog, setTDialog] = useState(false);  // task add/edit dialog
const [sDialog, setSDialog] = useState(false);  // submission review dialog
```

**Initial load:** `load('all')` on mount — fetches stats, questions, submissions, certs, and internships in 5 sequential API calls.

### 13.2 Stats Summary (always visible above tabs)

```
Interns | Exams Taken | Passed | Questions | Active Tasks | Pending Subs | Pending Certs | Pass Rate
```

Pass Rate = `Math.round((total_passed / total_attempts) * 100) + '%'`

### 13.3 Questions Tab

- Table: #, Question (truncated), Level chip (green/gold/red), Correct option, Active toggle, Actions
- **Add/Edit Dialog:** question text (multiline), 4 options, correct option select, level select
- **CSV Import:** `<input type="file" accept=".csv" hidden>` triggered by label button
  - Sends `multipart/form-data` with field `csv`
  - Backend parses: columns `question, option_a, option_b, option_c, option_d, correct_option, level`
- **Toggle active:** `POST /api/exam/admin/questions/:id/toggle` → flips `1 - is_active`

### 13.4 Submissions Tab

- Table: Intern name+email, Task name, Submitted date, Status chip, Review button
- **Review Dialog:** Shows intern name, task, submission text in pre-formatted box, link as anchor, then Decision dropdown (approved/needs_revision/rejected) + feedback text
- On "Submit Review": `PUT /api/exam/admin/submissions/:id` → updates status and admin_feedback

### 13.5 Certificates Tab

- Table: Cert No (gold), Intern, Program, Score+%, Issued date, Status chip, Approve/Reject buttons
- Approve: `POST /api/exam/admin/certificates/:id/approve` (no body needed)
- Reject: `window.prompt()` for note → `POST /api/exam/admin/certificates/:id/reject { note }`
- Buttons are conditionally shown: Approve only if status ≠ 'approved', Reject only if status ≠ 'rejected'

### 13.6 Internships Tab

- Table: Title, Deadline, Submission count, Pending count (orange chip if > 0), Active chip, Actions
- Add/Edit Dialog: title, description, instructions, resources, deadline (date picker)
- Toggle: hides/shows task from user internship list

### 13.7 CSV Export

```javascript
examApi({ method: 'GET', url: '/api/exam/admin/export', responseType: 'blob' })
  .then(r => {
    const url = URL.createObjectURL(new Blob([r.data]));
    const a = document.createElement('a');
    a.download = `interns-${date}.csv`;
    a.click();
  });
```

Backend SQL join:
```sql
SELECT u.full_name, u.email, u.phone, u.program, u.created_at,
       e.score, e.percentage, e.passed, e.submitted_at,
       c.certificate_no, c.issued_at
FROM users u
LEFT JOIN exam_attempts e ON e.user_id = u.id AND e.passed = 1
LEFT JOIN certificates c ON c.user_id = u.id
WHERE u.role = 'user'
ORDER BY u.created_at DESC
```

---

## 14. Data Flow Diagrams

### 14.1 Sign In Flow

```
User fills form (email, password)
        │ handleSubmit (e.preventDefault)
        ▼
POST /api/auth/login
        │
        ▼
Flask routes.py:
  User.query.filter_by(email=email).first()
  verify_password(password, user.password_hash)
  generate_jwt(user.id, user.role)
        │
        ▼ { token: "eyJ..." }
        │
        ▼
localStorage.setItem('token', token)
navigate('/dashboard')
        │
        ▼
DashboardLayout renders
  → useEffect: parseJwt(token) → setIsAdmin(role === 'admin')
  → Header re-renders: sees token, shows "Log Out" + "Dashboard" links
  → Dashboard mounts: GET /api/auth/profile
```

### 14.2 Exam Submission Flow

```
User on ExamTake:
  POST /api/exam/submit { attemptId, answers }
        │
        ▼ Flask exam_routes.py:
  verify attempt ownership + in-progress
  load question_ids from attempt
  SELECT correct_option from questions
  compute score, percentage, passed
  UPDATE exam_attempts SET score, percentage, passed, submitted_at=NOW()
        │
        │ if passed:
        ▼
  cert_no = 'IM-' + random(10)
  INSERT INTO certificates (cert_no, user_id, attempt_id, status='approved')
        │
        ▼ { score, percentage, passed, total, certificate_no }
        │
        ▼ Frontend:
  navigate('/dashboard/exam/result?score=38&total=50&passed=true&cert=IM-...')
        │
        ▼ ExamResult reads query params, shows result card
  if passed && cert: "Download Certificate" button enabled
```

### 14.3 Certificate Verify Flow (Public)

```
Anyone visits /verify/IM-A3B9XK27PQ
        │
        ▼ ExamVerify mounts (no auth required, no Header)
axios.get('/api/exam/certificate/verify/IM-A3B9XK27PQ')
        │ (no Authorization header needed)
        ▼ Flask:
  JOIN certificates + users + exam_attempts
  WHERE c.certificate_no = 'IM-A3B9XK27PQ'
        │
        ▼ { full_name, program, score, percentage, issued_at, status }
        │
        ▼ Shows verified card with:
  ✓ green Verified icon
  Certificate No, Recipient, Program, Score, Issued On
  Status chip: "Approved & Valid"
```

---

## 15. Design System & Theming

### 15.1 Main App Colors (MUI theme)

| Token | Value | Used for |
|---|---|---|
| `primary.main` | `#38bdf8` | Buttons, links, active states |
| `secondary.main` | `#a78bfa` | Accent |
| `background.default` | `#0b0f19` | Page background |
| `background.paper` | `#1e293b` | Cards, drawers |
| `text.primary` | `#f8fafc` | Body text |
| `text.secondary` | `#94a3b8` | Subtitles, captions |

### 15.2 Exam Portal Colors (local `C` constants)

| Token | Value | Used for |
|---|---|---|
| `C.gold` | `#d4974a` | Primary accent, borders, icons |
| `C.goldLight` | `#f0c07a` | Headings, highlighted values |
| `C.goldGlow` | `rgba(212,151,74,0.4)` | Glow effects |
| `C.muted` | `#9e8268` | Labels, captions |
| `C.text` | `#f0e6d6` | Body text |
| `C.border` | `rgba(210,170,120,0.14)` | Card borders |
| `C.surface` | `rgba(255,240,220,0.04)` | Card backgrounds |
| `C.green` | `#80c99a` | PASSED state |
| `C.greenBg` | `rgba(106,177,135,0.12)` | PASSED card bg |
| `C.red` | `#e08880` | FAILED state |
| `C.redBg` | `rgba(192,86,74,0.08)` | FAILED card bg |

### 15.3 Typography

- **Display headings (h2, h4, h5):** `"Outfit", sans-serif` — geometric, modern
- **Body:** `"Inter", "Roboto"` — readable
- **Certificate body text:** `Times-Roman` via ReportLab — formal letter style

### 15.4 UI Patterns

- **Rounded corners everywhere:** `borderRadius: '8px'–'20px'`
- **Subtle borders instead of shadows:** `border: '1px solid rgba(...)'`
- **No `textTransform: 'uppercase'` on buttons** (overridden globally to `'none'`)
- **Status chips:** Small, font-weight 700, low-opacity background, matching border
- **Gold gradient buttons in exam portal:** `background: linear-gradient(135deg, #d4974a, #b8761e)` with dark text `#1a0e00`
- **Blue gradient buttons in main app:** `background: linear-gradient(135deg, #38bdf8, #0284c7)`

---

## 16. Environment & Configuration

### `backend/.env`

```env
DATABASE_URL=mysql+pymysql://root:Password#5@localhost/infinity
DB_USER=root
DB_PASSWORD=Password#5
SECRET_KEY=your-very-secret-key-change-in-production
JWT_EXP_DELTA_SECONDS=3600
JWT_ALGORITHM=HS256
NEXT_PUBLIC_BASE_URL=http://localhost:5174
```

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | SQLAlchemy (`__init__.py`) | Main DB connection string |
| `DB_USER` | PyMySQL (`exam_routes.py`) | Exam DB username |
| `DB_PASSWORD` | PyMySQL (`exam_routes.py`) | Exam DB password |
| `SECRET_KEY` | `utils.py`, `exam_routes.py` | JWT signing (also Flask secret) |
| `JWT_SECRET` | `exam_routes.py` | Alternative JWT key name (checked first) |
| `JWT_EXP_DELTA_SECONDS` | `utils.py` | Token lifetime (default 3600 = 1h) |
| `JWT_ALGORITHM` | `utils.py` | Algorithm (default HS256) |
| `NEXT_PUBLIC_BASE_URL` | `exam_routes.py` PDF gen | QR code base URL in certificates |

### `frontend/vite.config.js`

```javascript
server: {
  port: 5174,
  open: true,     // auto-opens browser
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:5000',
      changeOrigin: true,
      secure: false,
    }
  }
}
```

**How the proxy works:** In development, every request from the browser to `/api/*` is intercepted by the Vite dev server and forwarded to Flask at port 5000. The browser only ever talks to port 5174; Flask never needs CORS configuration for `/api` in development. In production (after `npm run build`), the proxy is gone — Flask must serve static files or Nginx must proxy.

---

## 17. Running & Building

### Development

```bash
# Terminal 1 — Backend
cd backend
python run.py          # Flask on http://127.0.0.1:5000

# Terminal 2 — Frontend
cd frontend
npm run dev            # Vite on http://localhost:5174
```

### First-time Database Setup

```bash
# Create and seed both databases
mysql -u root -p < database/seed_main.sql   # creates infinity DB + default admin
mysql -u root -p < database/seed_exam.sql   # creates infinitym_exam DB + 50 MCQs
```

### Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

Key packages:
```
Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-CORS
PyMySQL
PyJWT
bcrypt
python-dotenv
reportlab          # PDF generation
qrcode[pil]        # QR code (pil = Pillow support for PNG rendering)
Pillow             # Image processing for QR code embed
```

### Production Build

```bash
cd frontend
npm run build      # outputs to frontend/dist/
```

For production deployment (Hostinger VPS):
- Serve `frontend/dist/` with Nginx (all routes → `index.html` for SPA)
- Run Flask with Gunicorn behind Nginx
- Set `NEXT_PUBLIC_BASE_URL` to actual domain for correct QR codes
- Change `CORS origins` from `"*"` to actual domain in `__init__.py`
- Set a strong `SECRET_KEY`

---

## Appendix: Known Design Decisions & Trade-offs

| Decision | Reason |
|---|---|
| Two separate MySQL databases | Exam portal was originally a separate app; keeping two schemas allows independent migration/backup |
| PyMySQL for exam routes (not SQLAlchemy) | Direct control over queries; exam queries involve complex JSON operations and multi-schema joins |
| JWT stored in localStorage | Simple; no backend session store needed. Trade-off: XSS risk. For higher security, use httpOnly cookies |
| Token decoded client-side for admin detection | Avoids extra API call on sidebar render. The backend still enforces admin on every protected route |
| Auto-provision exam users on first API call | Zero friction — no separate exam registration step. Users log in once and access everything |
| `answer`/`link` column names (not `submission_text`/`submission_url`) | Historical naming in DB schema. Frontend sends `submission_text`/`submission_url`; backend maps them |
| Timer computed from `startedAt` server timestamp | Prevents cheating by refreshing the page (timer can't be reset) |
| Questions randomly sampled per attempt (not per user) | Fairness: each attempt gets a fresh random set within level quotas |
| Certificate status starts as `'approved'` | Auto-approval flow; admin can retroactively reject. Saves manual approval step for every cert |
