-- Datos semilla iniciales (los mismos definidos en src/storage.ts)
INSERT OR IGNORE INTO rankings (id, name, mangoes, nests, level, created_at, is_seed) VALUES
  ('seed-1', 'MANGOKID',   48, 12, 12, 1, 1),
  ('seed-2', 'SOLTROPIC',  36,  9,  9, 2, 1),
  ('seed-3', 'CHICOPLAYA', 28,  7,  7, 3, 1),
  ('seed-4', 'BRISAMAX',   21,  5,  5, 4, 1),
  ('seed-5', 'PIEDRAPRO',  14,  3,  4, 5, 1),
  ('seed-6', 'LUNAVERDE',   9,  2,  3, 6, 1),
  ('seed-7', 'TICOSOL',     5,  1,  2, 7, 1);
