-- The accounts of AutoCourse, in the D1 database bound as DB. Applied with:
--   wrangler d1 execute autocourse --remote --file server/schema.sql
-- A user is who Google says signed in (its "sub"); no password and no email are kept.
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  google_sub TEXT NOT NULL UNIQUE,
  name TEXT,
  picture TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id),
  expires_at INTEGER NOT NULL
);
-- The learner's graph: one row per learner, course, element and skill.
-- kind is skill (element ''), word, concept or lesson; skill is oir, leer, escribir or hablar.
CREATE TABLE IF NOT EXISTS user_element (
  user_id INTEGER NOT NULL REFERENCES users (id),
  store TEXT NOT NULL,
  kind TEXT NOT NULL,
  element TEXT NOT NULL,
  skill TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  ko INTEGER NOT NULL DEFAULT 0,
  last_day TEXT,
  PRIMARY KEY (user_id, store, kind, element, skill)
);
-- What the course page remembers besides the graph: best round per lesson, days practised, last place.
CREATE TABLE IF NOT EXISTS user_course (
  user_id INTEGER NOT NULL REFERENCES users (id),
  store TEXT NOT NULL,
  best TEXT NOT NULL DEFAULT '{}',
  days TEXT NOT NULL DEFAULT '[]',
  pos TEXT,
  updated_at TEXT,
  PRIMARY KEY (user_id, store)
);
