-- RenovatieCheck · r/Offertes market data

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  selftext TEXT,
  author TEXT,
  created_utc INTEGER NOT NULL,
  permalink TEXT,
  num_comments INTEGER DEFAULT 0,
  score INTEGER DEFAULT 0,
  category TEXT,
  region TEXT,
  m2 REAL,
  fetched_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  parent_id TEXT,
  author TEXT,
  body TEXT,
  created_utc INTEGER,
  score INTEGER DEFAULT 0,
  fetched_at TEXT NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts(id)
);

CREATE TABLE IF NOT EXISTS price_observations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id TEXT NOT NULL,
  comment_id TEXT,
  source TEXT NOT NULL CHECK (source IN ('post', 'comment')),
  category TEXT NOT NULL,
  amount_eur INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  m2 REAL,
  region TEXT,
  context TEXT,
  confidence REAL NOT NULL DEFAULT 0.5,
  created_utc INTEGER,
  FOREIGN KEY (post_id) REFERENCES posts(id)
);

CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
CREATE INDEX IF NOT EXISTS idx_obs_category ON price_observations(category);
CREATE INDEX IF NOT EXISTS idx_obs_amount ON price_observations(amount_eur);
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id);

CREATE TABLE IF NOT EXISTS ingest_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  posts_upserted INTEGER DEFAULT 0,
  comments_upserted INTEGER DEFAULT 0,
  observations_upserted INTEGER DEFAULT 0,
  notes TEXT
);
