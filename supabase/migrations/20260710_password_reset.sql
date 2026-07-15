-- Run in Supabase SQL Editor if your database was created before password reset support.

CREATE TABLE IF NOT EXISTS password_reset_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_user_created
  ON password_reset_codes (user_id, created_at DESC);

ALTER TABLE password_reset_codes ENABLE ROW LEVEL SECURITY;

-- Normalize legacy Ethiopian phones (090... -> +2519...)
UPDATE users
SET phone = '+251' || SUBSTRING(phone FROM 2)
WHERE phone ~ '^0[0-9]{9}$';
