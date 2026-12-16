-- =============================================================
--  Infinity M — Main App Full Seed
--  Run this ONCE after cloning to set up the infinity DB.
--  Usage: mysql -u root -p < database/seed_main.sql
--
--  Creates one admin + one test user (passwords below):
--    admin@infinitym.com  /  Admin@123
--    testuser@infinitym.com  /  Test@123
-- =============================================================

CREATE DATABASE IF NOT EXISTS infinity CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE infinity;

-- ── Tables ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(50)  DEFAULT 'user',
    full_name     VARCHAR(255),
    gender        VARCHAR(50),
    dob           VARCHAR(50),
    created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    category    VARCHAR(100) NOT NULL,
    website_url VARCHAR(512) NOT NULL,
    image_url   VARCHAR(512),
    price       FLOAT,
    click_count INT          DEFAULT 0,
    created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS transactions (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT,
    product_id INT,
    amount     FLOAT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(255),
    email      VARCHAR(255),
    message    TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_feedbacks (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT,
    feedback   TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Seed users ────────────────────────────────────────────────
-- Passwords are bcrypt hashed. Plain-text versions:
--   admin@infinitym.com   → Admin@123
--   testuser@infinitym.com → Test@123

INSERT INTO users (email, password_hash, role, full_name, gender, dob, created_at) VALUES
(
  'admin@infinitym.com',
  '$2b$12$cDnSHseC076ORi3fNwYbnuxm29B.guGacYhQui3G/Ja1TOBLTGDOO',
  'admin',
  'Admin',
  'male',
  '2000-01-01',
  NOW()
),
(
  'testuser@infinitym.com',
  '$2b$12$84YjodEPv/.4CJzqd0HakuDVXRaEXOZ.KEIaobt52vrVp9a0WCHUe',
  'user',
  'Test User',
  'male',
  '2000-01-01',
  NOW()
)
ON DUPLICATE KEY UPDATE email = email;
