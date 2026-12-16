CREATE TABLE shipsite_contact_messages (
 id TEXT PRIMARY KEY NOT NULL,
 path TEXT NOT NULL,
 payload TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX inbox_age ON shipsite_contact_messages(created_at);
CREATE TABLE contact_requests (
 request_key TEXT PRIMARY KEY,
 message_id TEXT NOT NULL UNIQUE REFERENCES shipsite_contact_messages(id) ON DELETE CASCADE
);
CREATE TABLE rate_salts (utc_day INTEGER PRIMARY KEY, salt TEXT NOT NULL);
CREATE TABLE contact_arrivals (source_hash TEXT NOT NULL, sent_at INTEGER NOT NULL);
CREATE INDEX arrivals_source ON contact_arrivals(source_hash,sent_at);
CREATE INDEX arrivals_age ON contact_arrivals(sent_at);
