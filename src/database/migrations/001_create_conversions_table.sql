-- Tabel pentru stocarea conversiilor PDF to Word
CREATE TABLE IF NOT EXISTS conversions (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255), -- ID-ul utilizatorului din Clerk sau alt sistem de autentificare
  original_filename VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- success, failed, pending
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pentru căutări rapide după user_id
CREATE INDEX IF NOT EXISTS idx_conversions_user_id ON conversions(user_id);

-- Index pentru căutări rapide după created_at
CREATE INDEX IF NOT EXISTS idx_conversions_created_at ON conversions(created_at DESC);

-- Trigger pentru actualizarea automată a updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_conversions_updated_at
  BEFORE UPDATE ON conversions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
