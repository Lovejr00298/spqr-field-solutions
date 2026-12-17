CREATE TABLE IF NOT EXISTS inquiries (
 request_id TEXT PRIMARY KEY NOT NULL,
 profession TEXT NOT NULL CHECK(profession IN ('field','real','health')),
 service TEXT NOT NULL,
 email TEXT NOT NULL,
 business TEXT NOT NULL,
 message TEXT NOT NULL,
 fingerprint TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (datetime('now')),
 status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','reviewed','closed'))
);
CREATE INDEX IF NOT EXISTS inquiries_created_at_idx ON inquiries(created_at);
CREATE INDEX IF NOT EXISTS inquiries_email_created_idx ON inquiries(email,created_at);
