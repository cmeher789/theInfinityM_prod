# The Infinity M — Project Flow & Architecture

## Overview

**The Infinity M** is a full-stack web platform combining a product directory with an integrated exam and internship portal. Users browse SaaS products, sign up, complete a certification exam, and submit internship tasks — all within one unified application.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3 · Flask · Flask-SQLAlchemy · PyMySQL |
| Auth | JWT (HS256) via PyJWT + bcrypt |
| Main DB | MySQL — `infinity` database |
| Exam DB | MySQL — `infinitym_exam` database |
| Frontend | React 18 · Vite · React Router v7 · Material UI (MUI) |
| PDF Gen | ReportLab · qrcode · Pillow |
| Dev proxy | Vite `/api` → Flask `localhost:5000` |

---

## Directory Structure

```
theInfinityM_prod/
├── backend/
│   ├── app/
│   │   ├── __init__.py        Flask app factory, blueprint registration
│   │   ├── models.py          SQLAlchemy ORM models (infinity DB)
│   │   ├── routes.py          Main API blueprint (/api)
│   │   ├── exam_routes.py     Exam API blueprint (/api/exam)
│   │   └── utils.py           JWT helpers, password hashing
│   ├── run.py                 Entry point: flask run
│   ├── requirements.txt       Python dependencies
│   └── .env                   DB credentials, SECRET_KEY
├── frontend/
│   ├── src/
│   │   ├── App.jsx            Root router (BrowserRouter)
│   │   ├── pages/
│   │   │   ├── SignIn.jsx
│   │   │   ├── SignUp.jsx
│   │   │   ├── DashboardLayout.jsx   Sidebar + nested routes
│   │   │   ├── Dashboard.jsx         Main user dashboard
│   │   │   └── ExamPortal.jsx        Exam portal entry + sub-routes
│   │   ├── exam/
│   │   │   ├── ExamContext.jsx       API helpers (Bearer token)
│   │   │   ├── ExamDashboard.jsx     User exam home
│   │   │   ├── ExamAdmin.jsx         Admin panel (4 tabs)
│   │   │   ├── ExamTake.jsx          Live exam interface
│   │   │   ├── ExamResult.jsx        Score + certificate display
│   │   │   ├── ExamInternships.jsx   User internship task list
│   │   │   └── ExamVerify.jsx        Public certificate verify page
│   │   └── components/
│   │       └── Header.jsx            Top nav bar
│   ├── index.html
│   └── vite.config.js         Proxy + port 5174
├── database/
│   ├── seed_main.sql          Seed for `infinity` DB
│   ├── seed_exam.sql          Seed for `infinitym_exam` DB
│   └── migrate.sql            Schema migration script
├── docs/
├── SETUP.md
└── FLOW.md                    (this file)
```

---

## Databases

### `infinity` (main app)

| Table | Purpose |
|---|---|
| `users` | Registered users. `role` = `visitor` or `admin` |
| `products` | SaaS/tool listings with click tracking |
| `transactions` | Payment records (placeholder) |
| `contact_messages` | Contact form submissions |
| `user_feedbacks` | Star ratings + comments |

### `infinitym_exam` (exam portal)

| Table | Purpose |
|---|---|
| `users` | Exam-portal mirror of main users (auto-provisioned) |
| `questions` | MCQ bank. Levels: `basic`, `intermediate`, `advanced` |
| `exam_attempts` | Per-user attempts with answers JSON, score, passed flag |
| `certificates` | Issued on pass. Status: `approved` / `rejected` |
| `internship_tasks` | Tasks published by admin |
| `task_submissions` | User task submissions. Columns: `answer`, `link` |
| `settings` | Single-row config: duration, pass %, max attempts, Q count |

---

## Authentication Flow

```
User enters email + password
        │
        ▼
POST /api/auth/login  (Flask / routes.py)
        │  verify password with bcrypt
        │  generate JWT: { sub: user_id, role, exp }
        ▼
JWT stored in localStorage (key: "token")
        │
        ▼
Every protected request:
  Authorization: Bearer <token>
        │
        ▼
Backend decoder:
  - Main routes:  decode_jwt() in utils.py
  - Exam routes:  _decode_main_token() in exam_routes.py
                  → auto-provisions user in infinitym_exam DB
                  → sets g.exam_user_id, g.exam_role
```

**JWT payload:** `{ sub: "1", role: "admin"|"visitor", iat, exp }`

**No separate exam login.** The same token works for both APIs. `exam_login_required` decorator bridges the two databases automatically on first visit.

---

## URL Structure

### React Frontend (Vite · port 5174)

| Path | Component | Auth |
|---|---|---|
| `/` | Home (product directory) | Public |
| `/signin` | SignIn | Public |
| `/signup` | SignUp | Public |
| `/dashboard` | DashboardLayout → Dashboard | Logged in |
| `/dashboard/exam` | DashboardLayout → ExamPortal → ExamDashboard | Logged in |
| `/dashboard/exam/admin` | ExamPortal → ExamAdmin | Admin only |
| `/dashboard/exam/take` | ExamPortal → ExamTake | Logged in |
| `/dashboard/exam/result` | ExamPortal → ExamResult | Logged in |
| `/dashboard/exam/internships` | ExamPortal → ExamInternships | Logged in |
| `/verify/:certNo` | ExamVerify | **Public** (no auth) |

### Flask Backend (port 5000)

#### Main API (`/api`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET/PUT | `/api/auth/profile` | JWT | Get/update profile |
| GET | `/api/products` | Public | List products (optional `?category=`) |
| POST | `/api/products` | Admin JWT | Create product |
| PUT | `/api/products/:id` | Admin JWT | Update product |
| DELETE | `/api/products/:id` | Admin JWT | Delete product |
| POST | `/api/products/:id/click` | Public | Track product click |
| POST | `/api/contact` | Public | Submit contact form |
| GET/POST | `/api/feedback` | Public/JWT | Get/submit feedback |

#### Exam API (`/api/exam`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/exam/me` | JWT | Whoami + auto-provision |
| GET | `/api/exam/dashboard` | JWT | Attempts, settings, cert info |
| POST | `/api/exam/start` | JWT | Start new attempt, returns `attemptId` |
| GET | `/api/exam/questions?attemptId=` | JWT | Fetch 20 questions for attempt |
| POST | `/api/exam/save` | JWT | Save answers mid-exam |
| POST | `/api/exam/submit` | JWT | Submit, score, issue cert if passed |
| GET | `/api/exam/internships` | JWT | List active tasks with user status |
| POST | `/api/exam/internships/:id/submit` | JWT | Submit or update task answer |
| GET | `/api/exam/certificate/verify/:certNo` | **Public** | Verify certificate |
| GET | `/api/exam/certificate/download/:certNo` | JWT | Download PDF certificate |
| GET | `/api/exam/admin/stats` | Admin JWT | Dashboard stats |
| GET/PUT | `/api/exam/admin/settings` | Admin JWT | Exam configuration |
| GET/POST | `/api/exam/admin/questions` | Admin JWT | List/add questions |
| GET/PUT/DELETE | `/api/exam/admin/questions/:id` | Admin JWT | Manage question |
| POST | `/api/exam/admin/questions/:id/toggle` | Admin JWT | Toggle active state |
| POST | `/api/exam/admin/questions/import` | Admin JWT | Bulk import via CSV |
| GET | `/api/exam/admin/users` | Admin JWT | All exam users |
| GET | `/api/exam/admin/submissions` | Admin JWT | All task submissions |
| PUT | `/api/exam/admin/submissions/:id` | Admin JWT | Review submission |
| GET | `/api/exam/admin/certificates` | Admin JWT | All certificates |
| POST | `/api/exam/admin/certificates/:id/approve` | Admin JWT | Approve certificate |
| POST | `/api/exam/admin/certificates/:id/reject` | Admin JWT | Reject certificate |
| GET | `/api/exam/admin/internships` | Admin JWT | Manage internship tasks |
| POST | `/api/exam/admin/internships` | Admin JWT | Create task |
| PUT/DELETE | `/api/exam/admin/internships/:id` | Admin JWT | Update/delete task |
| POST | `/api/exam/admin/internships/:id/toggle` | Admin JWT | Toggle active |
| GET | `/api/exam/admin/export` | Admin JWT | Download users CSV |

---

## Key User Flows

### 1. Sign Up & Login

```
/signup → POST /api/auth/signup
        ← JWT token
        → stored in localStorage
        → navigate to /dashboard
```

### 2. Exam Flow

```
/dashboard/exam  →  GET /api/exam/me       (auto-provisions exam user on first visit)
                 →  GET /api/exam/dashboard (shows attempts, settings, certificate)

[Start Exam]    →  POST /api/exam/start    → returns attemptId
                →  GET  /api/exam/questions?attemptId=X  (20 questions: 7 basic, 7 intermediate, 6 advanced)

[During Exam]   →  POST /api/exam/save     (auto-save every 30s)

[Submit]        →  POST /api/exam/submit
                ←  { score, percentage, passed, certificate_no }
                →  navigate to /dashboard/exam/result

[If Passed]     →  GET /api/exam/certificate/download/:certNo  → PDF download
```

### 3. Exam Scoring

- 20 questions drawn randomly: 7 basic + 7 intermediate + 6 advanced
- Default settings: 50 questions_per_exam reference, 60 min, 75% pass threshold, 3 max attempts
- Score = correct answers counted against `correct_option` in DB
- Percentage = (score / questions_per_exam) × 100
- If `percentage >= pass_percentage`: attempt marked `passed=1`, certificate auto-generated with ID format `IM-XXXXXXXXXX`

### 4. Certificate Verify (Public)

```
/verify/:certNo  →  GET /api/exam/certificate/verify/:certNo  (no auth)
                 ←  { full_name, program, score, percentage, issued_at, status }
                     OR 404 "Certificate not found"
```

The certificate PDF includes a QR code pointing to this verify URL.

### 5. Internship Task Flow

```
User:
  /dashboard/exam/internships  →  GET /api/exam/internships
                                ←  tasks with my_status (null / pending / approved / needs_revision / rejected)
  [Submit Task]                →  POST /api/exam/internships/:id/submit
                                   body: { submission_text, submission_url }

Admin:
  /dashboard/exam/admin (Submissions tab)
                               →  GET /api/exam/admin/submissions
  [Review]                     →  PUT /api/exam/admin/submissions/:id
                                   body: { status: "approved"|"needs_revision"|"rejected", admin_feedback }
```

### 6. Admin Panel

Accessible only when JWT `role == "admin"`. Four tabs:

| Tab | Data | Actions |
|---|---|---|
| Questions | Full question bank | Add, edit, delete, toggle active, bulk CSV import |
| Submissions | All task submissions | Approve / request revision / reject with feedback |
| Certificates | All issued certs | Approve / reject with note, download PDF |
| Internships | All tasks | Create, edit, delete, toggle active |

Stats summary at top of admin panel (from `GET /api/exam/admin/stats`):
- Total users, total attempts, total passed
- Active questions count, active tasks count
- Pending submissions count, pending certificates count
- Last 20 exam submissions table

---

## User Provisioning (Exam DB Bridge)

When any `exam_login_required` route is called, the decorator:

1. Decodes the main JWT → gets `user_id`
2. Looks up the user in `infinity.users`
3. Checks if `infinitym_exam.users` has a row for that email
4. If not: inserts one (copies `full_name`, `email`, maps `role`, sets dummy password hash)
5. Sets `g.exam_user_id` for the route handler

This means users never need a separate exam registration — their main account gives instant access.

---

## Running Locally

```bash
# Backend (port 5000)
cd backend
python run.py

# Frontend (port 5174)
cd frontend
npm run dev
```

Vite proxies all `/api/*` calls to `http://127.0.0.1:5000`.

Access the app at `http://localhost:5174`.

---

## Environment Variables

File: `backend/.env`

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLAlchemy URI for `infinity` DB |
| `DB_USER` | MySQL username (also used by exam_routes) |
| `DB_PASSWORD` | MySQL password |
| `SECRET_KEY` | JWT signing secret |
| `NEXT_PUBLIC_BASE_URL` | Base URL used in certificate QR codes (default: `http://localhost:5174`) |

---

## Roles

| Role | Main App | Exam Portal |
|---|---|---|
| `visitor` / `user` | Browse products, feedback, contact | Take exam, submit tasks, download own cert |
| `admin` | CRUD products, all main data | Full admin panel, all data, cannot take exam |

Admin status is set once in `infinity.users.role` and mirrors automatically to `infinitym_exam.users.role`.
