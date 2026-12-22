-- =============================================================
--  Infinity M — Migration for existing infinitym_exam DBs
--  Run once if the DB already exists from an older seed.
--  Usage: mysql -u root -p infinitym_exam < database/migrate.sql
-- =============================================================

USE infinitym_exam;

-- Extend certificates table
ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS status      ENUM('pending','approved','rejected') DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS approved_at DATETIME,
  ADD COLUMN IF NOT EXISTS admin_note  TEXT;

-- Internship tasks
CREATE TABLE IF NOT EXISTS internship_tasks (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    title        VARCHAR(255) NOT NULL,
    description  TEXT,
    instructions TEXT,
    resources    TEXT,
    deadline     DATE,
    assigned_to  VARCHAR(50) DEFAULT 'all',
    is_active    TINYINT(1)  DEFAULT 1,
    created_at   DATETIME    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS task_assignments (
    id      INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    user_id INT NOT NULL,
    UNIQUE KEY uq_task_user (task_id, user_id),
    FOREIGN KEY (task_id) REFERENCES internship_tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)            ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS task_submissions (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    task_id          INT NOT NULL,
    user_id          INT NOT NULL,
    submission_text  TEXT,
    submission_url   VARCHAR(500),
    status           ENUM('pending','approved','needs_revision','rejected') DEFAULT 'pending',
    admin_feedback   TEXT,
    reviewed_at      DATETIME,
    submitted_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES internship_tasks(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);
