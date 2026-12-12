CREATE TABLE IF NOT EXISTS members (
 uid TEXT PRIMARY KEY, alias TEXT NOT NULL UNIQUE, invite TEXT NOT NULL UNIQUE,
 version INTEGER NOT NULL, records TEXT NOT NULL, title TEXT NOT NULL,
 total INTEGER NOT NULL, week TEXT NOT NULL, weekly INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS total_points ON members(total DESC);
CREATE INDEX IF NOT EXISTS week_points ON members(week,weekly DESC);
CREATE TABLE IF NOT EXISTS links (
 sender TEXT NOT NULL REFERENCES members(alias) ON DELETE CASCADE,
 receiver TEXT NOT NULL REFERENCES members(alias) ON DELETE CASCADE,
 PRIMARY KEY(sender,receiver), CHECK(sender<>receiver)
);
CREATE INDEX IF NOT EXISTS incoming ON links(receiver);
