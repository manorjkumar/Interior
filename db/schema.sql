-- FRESHBEES INTERIOR - Consultation Enquiries Schema (PostgreSQL / Neon)
-- Run once on your Neon PostgreSQL database before enabling live submissions.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code VARCHAR(24) NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  email VARCHAR(160) NOT NULL,
  city VARCHAR(120) NOT NULL DEFAULT '',
  residence_scope VARCHAR(80) NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  estimate_summary JSONB,
  status VARCHAR(24) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'qualified', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultations_created_at
  ON consultations (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_consultations_status
  ON consultations (status);

CREATE INDEX IF NOT EXISTS idx_consultations_email_created
  ON consultations (LOWER(email), created_at DESC);
