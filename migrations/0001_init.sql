-- Esquema inicial para el ranking mundial de MacamanGO!
CREATE TABLE IF NOT EXISTS rankings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 12),
  mangoes INTEGER NOT NULL DEFAULT 0 CHECK (mangoes >= 0),
  nests INTEGER NOT NULL DEFAULT 0 CHECK (nests >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  created_at INTEGER NOT NULL,
  is_seed INTEGER NOT NULL DEFAULT 0 CHECK (is_seed IN (0, 1))
);

CREATE INDEX IF NOT EXISTS idx_rankings_order
  ON rankings (mangoes DESC, nests DESC, level DESC, created_at DESC);
