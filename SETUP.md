# The Infinity M — Setup Guide

## Prerequisites

Make sure these are installed before starting:

| Tool | Version | Download |
|------|---------|----------|
| Python | 3.10+ | https://python.org |
| Node.js | 18+ | https://nodejs.org |
| MySQL | 8.0+ | https://dev.mysql.com/downloads |
| Git | any | https://git-scm.com |

---

## Step 1 — Clone the Repository

```bash
git clone https://github.com/cmeher789/theInfinityM_prod.git
cd theInfinityM_prod
```

> Pull from the **`main`** branch (default). It has everything.

---

## Step 2 — Create the Environment File

Inside the `backend/` folder, create a file named `.env`:

```
DATABASE_URL=mysql+pymysql://root:YOUR_MYSQL_PASSWORD@localhost/infinity
SECRET_KEY=infinitym-secret-key-2024-prod
DB_PASSWORD=YOUR_MYSQL_PASSWORD
```

> Replace `YOUR_MYSQL_PASSWORD` with your MySQL root password.

---

## Step 3 — Seed the Databases

Open a terminal and run both seed files. This creates the databases, tables, and all 50 exam questions automatically.

```bash
mysql -u root -p < database/seed_main.sql
mysql -u root -p < database/seed_exam.sql
```

Enter your MySQL password when prompted.

> This only needs to be done **once**.

---

## Step 4 — Install Backend Dependencies

```bash
cd backend
pip install flask flask-sqlalchemy flask-migrate flask-cors pyjwt bcrypt pymysql python-dotenv
```

> Do **not** use a virtual environment (venv) if you are on Windows — use system Python directly.

---

## Step 5 — Install Frontend Dependencies

Open a **new terminal**:

```bash
cd frontend
npm install
```

---

## Step 6 — Run the Project

You need **two terminals open at the same time**.

**Terminal 1 — Backend (Flask)**
```bash
cd backend
python run.py
```
Runs at: http://localhost:5000

**Terminal 2 — Frontend (React)**
```bash
cd frontend
npm run dev
```
Runs at: http://localhost:5174

---

## Step 7 — Open in Browser

Go to: **http://localhost:5174**

---

## Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@infinitym.com | Admin@123 |
| User | testuser@infinitym.com | Test@123 |

---

## What's Inside

| Feature | URL |
|---------|-----|
| Home | http://localhost:5174 |
| Sign In | http://localhost:5174/signin |
| Dashboard | http://localhost:5174/dashboard |
| Exam Portal | http://localhost:5174/dashboard/exam |

---

## Folder Structure

```
theInfinityM_prod/
├── backend/
│   ├── app/
│   │   ├── __init__.py        ← Flask app factory
│   │   ├── routes.py          ← Main app API routes
│   │   ├── exam_routes.py     ← Exam portal API routes
│   │   ├── models.py          ← SQLAlchemy models
│   │   └── utils.py           ← JWT + password helpers
│   ├── .env                   ← Your local secrets (not in git)
│   └── run.py                 ← Entry point
│
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── DashboardLayout.jsx  ← Sidebar layout
│       │   └── ExamPortal.jsx       ← Exam entry page
│       └── exam/
│           ├── ExamContext.jsx      ← Shared auth/axios
│           ├── ExamDashboard.jsx    ← Stats + start button
│           ├── ExamTake.jsx         ← Questions + timer
│           └── ExamResult.jsx       ← Score + certificate
│
└── database/
    ├── seed_main.sql   ← Creates infinity DB + users
    └── seed_exam.sql   ← Creates infinitym_exam DB + 50 questions
```

---

## Common Errors

| Error | Fix |
|-------|-----|
| `Access denied for user 'root'` | Wrong MySQL password in `.env` |
| `No module named flask` | Run `pip install flask ...` again with system Python |
| `ENOENT` on npm install | Make sure you are inside the `frontend/` folder |
| Port already in use | Kill the process using that port and try again |
| `Authentication required` on Exam Portal | Log in first at `/signin` before visiting `/dashboard/exam` |
