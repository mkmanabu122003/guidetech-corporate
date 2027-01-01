-- One row per form submission. Written before anything is sent.
CREATE TABLE inquiries (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  form_name TEXT NOT NULL,                 -- guidetech-contact | japan-partner-contact
  fields TEXT NOT NULL,                    -- JSON: allow-listed fields only
  reject_reason TEXT,                      -- set = stored, but nothing was sent
  notify_status TEXT NOT NULL,             -- pending | sent | failed | off
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,                         -- error code only, never field values
  updated_at TEXT
);
CREATE INDEX inquiries_created ON inquiries (created_at);
