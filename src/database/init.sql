-- Script de inițializare baza de date
-- Rulează acest script pentru a crea baza de date și tabelele necesare

-- Creează baza de date (rulează manual dacă nu există)
-- CREATE DATABASE narcisa_ioana_db;

-- Conectează-te la baza de date și rulează următoarele comenzi:

-- Tabel pentru stocarea conversiilor PDF to Word
CREATE TABLE IF NOT EXISTS conversions (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255), -- ID-ul utilizatorului din Clerk sau alt sistem de autentificare
  original_filename VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- success, failed, pending
  converted_filename VARCHAR(255), -- Numele fișierului convertit
  file_path VARCHAR(500), -- Path-ul fișierului salvat pe disk
  converted_file_size BIGINT, -- Dimensiunea fișierului convertit
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pentru căutări rapide după user_id
CREATE INDEX IF NOT EXISTS idx_conversions_user_id ON conversions(user_id);

-- Index pentru căutări rapide după created_at
CREATE INDEX IF NOT EXISTS idx_conversions_created_at ON conversions(created_at DESC);

-- Index pentru căutări rapide după file_path
CREATE INDEX IF NOT EXISTS idx_conversions_file_path ON conversions(file_path);

-- Trigger pentru actualizarea automată a updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_conversions_updated_at ON conversions;
CREATE TRIGGER update_conversions_updated_at
  BEFORE UPDATE ON conversions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Tabel pentru utilizatori (din Clerk)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY, -- Clerk user ID (user_xxx)
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  full_name VARCHAR(500),
  image_url TEXT, -- URL-ul imaginii de profil
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP, -- Ultima dată când utilizatorul s-a autentificat
  UNIQUE(email)
);

-- Index pentru căutări rapide după email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Index pentru căutări rapide după created_at
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- Trigger pentru actualizarea automată a updated_at pentru users
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Tabel pentru planuri/pachete
CREATE TABLE IF NOT EXISTS plans (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE, -- basic, pro, premium
  display_name VARCHAR(100) NOT NULL, -- Basic, Pro, Premium
  max_conversions INTEGER, -- NULL = nelimitat
  price DECIMAL(10, 2) DEFAULT 0.00, -- Prețul planului (pentru viitor)
  features TEXT[], -- Array de features
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserează planurile default
INSERT INTO plans (name, display_name, max_conversions, price, features) VALUES
  ('basic', 'Basic', 3, 0.00, ARRAY['3 conversii/lună', 'Suport email']),
  ('pro', 'Pro', 5, 9.99, ARRAY['5 conversii/lună', 'Suport priorititar', 'Export rapid']),
  ('premium', 'Premium', NULL, 19.99, ARRAY['Conversii nelimitate', 'Suport 24/7', 'Export prioritar', 'API access'])
ON CONFLICT (name) DO NOTHING;

-- Index pentru căutări rapide
CREATE INDEX IF NOT EXISTS idx_plans_name ON plans(name);

-- Adaugă câmpuri în tabelul users pentru plan
ALTER TABLE users
ADD COLUMN IF NOT EXISTS plan_id INTEGER REFERENCES plans(id) DEFAULT 1, -- Default: Basic
ADD COLUMN IF NOT EXISTS conversions_used INTEGER DEFAULT 0, -- Numărul de conversii folosite în luna curentă
ADD COLUMN IF NOT EXISTS conversions_reset_at TIMESTAMP DEFAULT (DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'); -- Data când se resetează contorul

-- Index pentru plan_id
CREATE INDEX IF NOT EXISTS idx_users_plan_id ON users(plan_id);
