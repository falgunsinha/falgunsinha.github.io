-- Visit analytics: one row per visit, plus its events. No IP addresses are stored.
CREATE TABLE IF NOT EXISTS visits (
  sid TEXT PRIMARY KEY,
  vh TEXT,
  start INTEGER,
  last INTEGER,
  city TEXT, region TEXT, country TEXT, tz TEXT, org TEXT,
  device TEXT, os TEXT, browser TEXT, lang TEXT, screen TEXT,
  ref TEXT, page TEXT,
  active INTEGER DEFAULT 0,
  scroll INTEGER DEFAULT 0,
  mailed INTEGER DEFAULT 0, -- 0 waiting, 1 emailed, 2 done (update sent or none needed)
  sent INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS visits_mail ON visits (mailed, start);
CREATE INDEX IF NOT EXISTS visits_vh ON visits (vh);
CREATE TABLE IF NOT EXISTS events (
  sid TEXT,
  t INTEGER,
  kind TEXT,
  detail TEXT,
  n INTEGER
);
CREATE INDEX IF NOT EXISTS events_sid ON events (sid);
-- Page translations: one row per language and text (k is a hash of the English text).
CREATE TABLE IF NOT EXISTS tr (
  lang TEXT,
  k TEXT,
  v TEXT,
  PRIMARY KEY (lang, k)
);
