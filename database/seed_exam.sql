-- =============================================================
--  Infinity M — Exam Portal Full Seed
--  Run this ONCE after cloning to set up infinitym_exam DB.
--  Usage: mysql -u root -p < database/seed_exam.sql
-- =============================================================

CREATE DATABASE IF NOT EXISTS infinitym_exam CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE infinitym_exam;

-- ── Tables ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(120) NOT NULL UNIQUE,
    phone         VARCHAR(20)  DEFAULT '',
    password_hash VARCHAR(255) NOT NULL,
    program       VARCHAR(120) DEFAULT '',
    role          ENUM('user','admin') DEFAULT 'user',
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS questions (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    question       TEXT         NOT NULL,
    option_a       VARCHAR(255) NOT NULL,
    option_b       VARCHAR(255) NOT NULL,
    option_c       VARCHAR(255) NOT NULL,
    option_d       VARCHAR(255) NOT NULL,
    correct_option CHAR(1)      NOT NULL,
    level          ENUM('basic','intermediate','advanced') DEFAULT 'basic',
    is_active      TINYINT(1)   DEFAULT 1
);

CREATE TABLE IF NOT EXISTS settings (
    id                    INT AUTO_INCREMENT PRIMARY KEY,
    exam_duration_minutes INT     DEFAULT 60,
    pass_percentage       DECIMAL(5,2) DEFAULT 75.00,
    questions_per_exam    INT     DEFAULT 50,
    max_attempts          INT     DEFAULT 3
);

CREATE TABLE IF NOT EXISTS exam_attempts (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT  NOT NULL,
    question_ids JSON,
    answers      JSON,
    score        INT,
    percentage   DECIMAL(5,2),
    passed       TINYINT(1) DEFAULT 0,
    started_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    submitted_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS certificates (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    certificate_no VARCHAR(60) NOT NULL UNIQUE,
    user_id        INT NOT NULL,
    attempt_id     INT NOT NULL,
    issued_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (attempt_id) REFERENCES exam_attempts(id)
);

-- ── Default settings ──────────────────────────────────────────

INSERT INTO settings (id, exam_duration_minutes, pass_percentage, questions_per_exam, max_attempts)
VALUES (1, 60, 75.00, 50, 3)
ON DUPLICATE KEY UPDATE
    exam_duration_minutes = VALUES(exam_duration_minutes),
    pass_percentage       = VALUES(pass_percentage),
    questions_per_exam    = VALUES(questions_per_exam),
    max_attempts          = VALUES(max_attempts);

-- ── 50 Questions (17 basic · 17 intermediate · 16 advanced) ──

INSERT INTO questions (question, option_a, option_b, option_c, option_d, correct_option, level, is_active) VALUES
-- BASIC (1–17)
('What does HTML stand for?','HighText Machine Language','HyperText Markup Language','Hyperlink Text Mark Language','Home Tool Markup Language','B','basic',1),
('Which tag creates the largest heading?','<h6>','<head>','<h1>','<header>','C','basic',1),
('Which tag inserts a line break?','<br>','<lb>','<break>','<hr>','A','basic',1),
('Which attribute sets a link''s destination?','src','link','url','href','D','basic',1),
('What does CSS stand for?','Creative Style System','Cascading Style Sheets','Computer Style Sheets','Colorful Style Sheets','B','basic',1),
('Which CSS property changes text colour?','font-color','text-color','color','foreground','C','basic',1),
('How do you select the element with id "main" in CSS?','.main','#main','*main','main','B','basic',1),
('Which tag links an external CSS file?','<style>','<css>','<script>','<link>','D','basic',1),
('Which tag embeds an image?','<img>','<image>','<pic>','<src>','A','basic',1),
('Which keyword declares a block-scoped variable that cannot be reassigned?','var','let','static','const','D','basic',1),
('Which statement prints to the browser console?','print()','console.log()','document.log()','window.print()','B','basic',1),
('Which element creates an unordered (bulleted) list?','<ol>','<li>','<ul>','<list>','C','basic',1),
('Which CSS property sets the space between content and border?','padding','margin','spacing','border-gap','A','basic',1),
('What does typeof null return in JavaScript?','"null"','"undefined"','"number"','"object"','D','basic',1),
('Which HTTP status code means "Not Found"?','200','404','301','500','B','basic',1),
('Which input type masks the characters typed?','text','hidden','password','secret','C','basic',1),
('Which operator checks both value and type equality?','===','==','=','!=','A','basic',1),
-- INTERMEDIATE (18–34)
('What is the default value of the CSS position property?','relative','absolute','fixed','static','D','intermediate',1),
('Which declaration turns an element into a flex container?','display: block','display: flex','display: inline','float: flex','B','intermediate',1),
('Which array method returns a new array of transformed elements?','forEach()','push()','map()','splice()','C','intermediate',1),
('What does JSON.parse() do?','Converts a JSON string into a JavaScript value','Converts an object into a JSON string','Only validates JSON','Downloads a JSON file','A','intermediate',1),
('Which HTTP method usually creates a new resource in a REST API?','GET','DELETE','HEAD','POST','D','intermediate',1),
('What is event bubbling?','An event firing twice','An event travelling from the target up through its ancestors','An event travelling from the document down to the target only','An event being cancelled','B','intermediate',1),
('Which CSS unit is relative to the root element''s font size?','em','px','rem','vh','C','intermediate',1),
('What does the defer attribute on a script tag do?','Blocks HTML parsing until the script runs','Downloads in parallel and runs after the HTML is parsed','Runs before any HTML loads','Disables the script','B','intermediate',1),
('Which is true about let and var?','Both are block-scoped','var is block-scoped, let is function-scoped','let is block-scoped, var is function-scoped','let can be redeclared in the same scope','C','intermediate',1),
('What does a Promise represent?','A loop that runs forever','A CSS animation','A database table','The eventual success or failure of an async operation','D','intermediate',1),
('Which keyword pauses an async function until a Promise settles?','await','yield','wait','pause','A','intermediate',1),
('Which semantic element holds the main navigation links?','<menu>','<nav>','<aside>','<section>','B','intermediate',1),
('Which media query targets screens 600px wide or narrower?','@media (min-width: 600px)','@screen 600px','@media (max-width: 600px)','@viewport 600px','C','intermediate',1),
('Which Git command uploads local commits to a remote repository?','git pull','git commit','git clone','git push','D','intermediate',1),
('Which SQL clause filters rows?','WHERE','ORDER BY','GROUP BY','SELECT','A','intermediate',1),
('What does box-sizing: border-box do?','Adds margin to the width','Makes width include padding and border','Removes the border','Excludes padding from the width','B','intermediate',1),
('What does localStorage.setItem() do?','Reads a value from local storage','Removes an item from local storage','Saves a key-value pair to local storage','Clears all local storage','C','intermediate',1),
-- ADVANCED (35–50)
('Which React hook runs side effects after render?','useState','useContext','useRef','useEffect','D','advanced',1),
('What does the Node.js event loop primarily enable?','Multithreading','Non-blocking I/O','Faster CSS rendering','SQL query optimisation','B','advanced',1),
('Which HTTP header prevents clickjacking?','Content-Type','X-Frame-Options','Authorization','Cache-Control','B','advanced',1),
('What is a SQL JOIN used for?','Adding a new column','Combining rows from two or more tables','Deleting duplicate rows','Encrypting data','B','advanced',1),
('What does CORS stand for?','Cross-Origin Resource Sharing','Client-Origin Request System','Cookie-Origin Resource Service','Cross-Object Rendering Scheme','A','advanced',1),
('Which React concept keeps data in sync across components without prop drilling?','useState','Context API','useEffect','useRef','B','advanced',1),
('What does npm run build typically do in a Next.js project?','Starts the dev server','Lints the code','Compiles and optimises the app for production','Runs tests','C','advanced',1),
('Which HTTP header carries a JWT for authenticated requests?','Cookie','Authorization','X-Auth-Token','Content-Type','B','advanced',1),
('Which SQL statement changes existing data in a table?','INSERT','SELECT','UPDATE','CREATE','C','advanced',1),
('What is the purpose of bcrypt in a web app?','Minifying CSS','Hashing passwords before storage','Generating QR codes','Compressing images','B','advanced',1),
('Which CSS property creates a grid layout?','flex','display: grid','float: grid','position: grid','B','advanced',1),
('What does the git stash command do?','Deletes the current branch','Temporarily shelves uncommitted changes','Merges two branches','Pushes commits to remote','B','advanced',1),
('Which Node.js module handles file system operations?','http','path','fs','os','C','advanced',1),
('What is XSS (Cross-Site Scripting)?','A CSS animation technique','Injecting malicious scripts into web pages viewed by others','A type of SQL injection','A React rendering optimisation','B','advanced',1),
('Which React hook stores a mutable value that does not trigger re-render?','useState','useEffect','useRef','useMemo','C','advanced',1),
('What does an httpOnly cookie prevent?','Server from reading the cookie','JavaScript from reading the cookie','The browser from storing the cookie','HTTPS connections','B','advanced',1);

-- ── Certificates (extended) ───────────────────────────────────────────────
ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS status      ENUM('pending','approved','rejected') DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS approved_at DATETIME,
  ADD COLUMN IF NOT EXISTS admin_note  TEXT;

-- ── Internship tasks ──────────────────────────────────────────────────────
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
