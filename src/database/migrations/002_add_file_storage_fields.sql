-- Migrație pentru adăugarea câmpurilor de stocare fișiere
-- Rulează acest script pentru a actualiza tabelul conversions

ALTER TABLE conversions
ADD COLUMN IF NOT EXISTS converted_filename VARCHAR(255),
ADD COLUMN IF NOT EXISTS file_path VARCHAR(500),
ADD COLUMN IF NOT EXISTS converted_file_size BIGINT;

-- Index pentru căutări rapide după file_path
CREATE INDEX IF NOT EXISTS idx_conversions_file_path ON conversions(file_path);
