-- Isolate drafts from the published project catalog. The worker never
-- exposes these object keys via /api/media.
CREATE TABLE IF NOT EXISTS plan_reviews (
  digest TEXT PRIMARY KEY,
  project_slug TEXT NOT NULL,
  tower TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_key TEXT NOT NULL,
  document_key TEXT,
  state TEXT NOT NULL CHECK(state IN ('archived','review','rejected','failed','approved')),
  reviewed_by TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS plan_reviews_site ON plan_reviews(project_slug,tower,updated_at);
CREATE TABLE IF NOT EXISTS unit_layouts (
  project_slug TEXT NOT NULL, tower TEXT NOT NULL, floor INTEGER NOT NULL,
  code TEXT NOT NULL, kind TEXT NOT NULL, net_tenths INTEGER NOT NULL,
  gross_tenths INTEGER NOT NULL, document_key TEXT NOT NULL, revision TEXT NOT NULL,
  PRIMARY KEY(project_slug,tower,floor,code)
);
