-- Migrație pentru crearea tabelului users
-- Stochează informații despre utilizatori din Clerk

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

-- Trigger pentru actualizarea automată a updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
