-- Applied automatically (idempotently) by src/lib/db.ts on first use.
-- Kept here as the readable reference for the data model.
CREATE TABLE IF NOT EXISTS enquiries (
  id             BIGSERIAL PRIMARY KEY,
  reference      TEXT NOT NULL UNIQUE,
  status         TEXT NOT NULL DEFAULT 'new',
  service        TEXT NOT NULL,
  service_detail TEXT NOT NULL,
  stage          TEXT NOT NULL,
  name           TEXT NOT NULL,
  whatsapp       TEXT NOT NULL,
  email          TEXT NOT NULL,
  university     TEXT NOT NULL,
  department     TEXT NOT NULL,
  programme      TEXT NOT NULL,
  deadline       DATE,
  description    TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiries_status_created_idx
  ON enquiries (status, created_at DESC);

CREATE TABLE IF NOT EXISTS enquiry_events (
  id          BIGSERIAL PRIMARY KEY,
  enquiry_id  BIGINT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL,   -- created | status | note
  detail      TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiry_events_enquiry_idx
  ON enquiry_events (enquiry_id, created_at);
