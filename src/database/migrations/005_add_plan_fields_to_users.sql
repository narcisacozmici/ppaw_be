-- Migrație pentru adăugarea câmpurilor de plan în tabelul users
-- Rulează acest script dacă tabelul users există deja dar nu are câmpurile pentru plan

-- Adaugă câmpuri în tabelul users pentru plan (dacă nu există deja)
ALTER TABLE users
ADD COLUMN IF NOT EXISTS plan_id INTEGER REFERENCES plans(id) DEFAULT 1, -- Default: Basic
ADD COLUMN IF NOT EXISTS conversions_used INTEGER DEFAULT 0, -- Numărul de conversii folosite în luna curentă
ADD COLUMN IF NOT EXISTS conversions_reset_at TIMESTAMP DEFAULT (DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'); -- Data când se resetează contorul

-- Index pentru plan_id
CREATE INDEX IF NOT EXISTS idx_users_plan_id ON users(plan_id);

-- Actualizează utilizatorii existenți care nu au plan_id setat
UPDATE users
SET
  plan_id = 1,
  conversions_used = 0,
  conversions_reset_at = DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
WHERE plan_id IS NULL;
