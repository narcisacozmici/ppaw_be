-- Migrație pentru crearea tabelului plans
-- Stochează planurile disponibile (Basic, Pro, Premium)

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
