# Exam Portal — Architecture & Auth Flow

## Overview

The Exam Portal is embedded inside the main Infinity M platform. Users log in once through the main app and get full access to the exam without a second login.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                   │
│                      localhost:5174                          │
│                                                             │
│   ┌─────────────────────────────────────────────────┐      │
│   │  DashboardLayout (sidebar)                       │      │
│   │   ├── /dashboard         → Dashboard.jsx         │      │
│   │   └── /dashboard/exam/*  → ExamPortal.jsx        │      │
│   │        ├── index         → ExamDashboard.jsx     │      │
│   │        ├── take          → ExamTake.jsx           │      │
│   │        └── result        → ExamResult.jsx         │      │
│   └─────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                     Bearer JWT Token
                              │
┌─────────────────────────────────────────────────────────────┐
│                  Backend (Flask + Python)                     │
│                      localhost:5000                          │
│                                                             │
│   /api/auth/*        → auth_routes.py  (main app auth)      │
│   /api/exam/*        → exam_routes.py  (exam portal)         │
│   /api/*             → routes.py       (main app)            │
└─────────────────────────────────────────────────────────────┘
              │                           │
    ┌─────────────────┐       ┌───────────────────┐
    │  DB: infinity   │       │ DB: infinitym_exam │
    │  (main app)     │       │  (exam portal)     │
    │                 │       │                    │
    │  users          │       │  users             │
    │  products       │       │  questions         │
    │  ...            │       │  exam_attempts     │
    └─────────────────┘       │  certificates      │
                              │  settings          │
                              └───────────────────┘
```

---

## Unified Auth Flow

### Step 1 — User logs in (main app)

```
POST /api/auth/login
Body: { email, password }

Response: { token: "eyJ..." }
```

Token is stored in `localStorage` as `token`. Payload:
```json
{
  "sub": "12",        ← user_id as string (PyJWT 2.x RFC 7519)
  "role": "user",
  "iat": 1234567890,
  "exp": 1234571490
}
```

---

### Step 2 — User navigates to Exam Portal

No redirect, no second login. The sidebar link `/dashboard/exam` loads `ExamPortal.jsx`, which reads `localStorage.getItem('token')` and calls `/api/exam/me`.

```
GET /api/exam/me
Headers: Authorization: Bearer <main_app_token>

Response: { id, email, role, full_name }
```

---

### Step 3 — Auto-provisioning (first visit only)

`exam_routes.py` decodes the main app token using the same `SECRET_KEY`. If the user doesn't exist in `infinitym_exam.users` yet, they are auto-created:

```python
def _provision_exam_user(main_payload):
    email = main_payload['email']   # fetched from infinity.users
    # INSERT INTO infinitym_exam.users (email, role, ...) if not exists
    # returns exam_user_id
```

This is transparent — the user never sees it happen.

---

### Step 4 — Exam Dashboard

```
GET /api/exam/dashboard
Headers: Authorization: Bearer <main_app_token>

Response: {
  user: { full_name, email, role },
  can_attempt: true,
  attempts: [ { id, score, passed, taken_at } ],
  settings: { max_attempts, num_questions, pass_score, duration_minutes }
}
```

---

### Step 5 — Start Exam

```
POST /api/exam/start
Headers: Authorization: Bearer <main_app_token>

Response: { attemptId: 13 }
```

---

### Step 6 — Get Questions

```
GET /api/exam/questions?attemptId=13
Headers: Authorization: Bearer <main_app_token>

Response: {
  questions: [ { id, question, options: [A,B,C,D] } ],  ← 50 questions, no answers
  duration: 60
}
```

---

### Step 7 — Save Progress (auto-save every 30s)

```
POST /api/exam/save
Headers: Authorization: Bearer <main_app_token>
Body: { attemptId: 13, answers: { "1": "B", "2": "C", ... } }

Response: { ok: true }
```

---

### Step 8 — Submit

```
POST /api/exam/submit
Headers: Authorization: Bearer <main_app_token>
Body: { attemptId: 13, answers: { ... } }

Response: {
  score: 38,
  total: 50,
  passed: true,
  certificate_no: "CERT-20261215-00042"
}
```

Frontend navigates to `/dashboard/exam/result?score=38&total=50&passed=true&cert=CERT-...`

---

## Token Decoding (exam_routes.py)

```python
def _decode_main_token():
    auth = request.headers.get('Authorization', '')
    token = auth.split(' ', 1)[1]
    secret = os.getenv('SECRET_KEY')
    payload = jwt.decode(token, secret, algorithms=['HS256'],
                         options={"verify_sub": False})
    payload['sub'] = int(payload['sub'])   # normalize to int for DB queries
    return payload
```

> **Why `verify_sub: False`?**  
> PyJWT 2.x enforces RFC 7519: `sub` must be a string. The main app now encodes it as `str(user_id)`, but this option is kept as a safety net for any tokens in the wild that still have an integer sub.

---

## Role-Based Access

| Role  | Exam Dashboard | Take Exam | Admin Stats |
|-------|---------------|-----------|-------------|
| user  | ✓             | ✓         | ✗ (403)     |
| admin | ✓             | ✓         | ✓           |

Admin routes: `/api/exam/admin/stats`, `/api/exam/admin/attempts`, `/api/exam/admin/questions/*`

---

## Key Files

| File | Purpose |
|------|---------|
| `backend/app/exam_routes.py` | All exam API routes, token decoder, auto-provisioner |
| `backend/app/utils.py` | `generate_jwt` / `decode_jwt` (shared with main app) |
| `frontend/src/pages/DashboardLayout.jsx` | Sidebar with Dashboard + Exam Portal nav |
| `frontend/src/pages/ExamPortal.jsx` | Exam entry — checks token, renders nested routes |
| `frontend/src/exam/ExamContext.jsx` | Shared axios wrapper that injects the Bearer token |
| `frontend/src/exam/ExamDashboard.jsx` | Attempt stats, start button, history |
| `frontend/src/exam/ExamTake.jsx` | Question renderer, timer, auto-save, submit |
| `frontend/src/exam/ExamResult.jsx` | Score display, pass/fail, certificate number |

---

## Running Locally

```bash
# Terminal 1 — Backend
cd backend
python run.py          # Flask on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev            # Vite on http://localhost:5174
```

**Test credentials:** `testuser@infinitym.com` / `Test@123`

---

## Databases

| Variable | Value |
|----------|-------|
| Main DB  | `infinity` (MySQL) |
| Exam DB  | `infinitym_exam` (MySQL) |
| DB User  | `root` |
| DB Host  | `localhost` |
