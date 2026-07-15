-- Block 2: Vendor Tracker schema for Supabase (PostgreSQL)
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run

-- ---------------------------------------------------------------------------
-- 1. Custom types
-- ---------------------------------------------------------------------------

CREATE TYPE user_role AS ENUM ('manager', 'director', 'sales', 'call_center');

CREATE TYPE visit_status AS ENUM (
  'accepted',
  'rejected',
  'follow-up',
  'no-decision-maker'
);

CREATE TYPE business_sector AS ENUM (
  'restaurant',
  'hotel',
  'shop',
  'cafe',
  'other'
);

CREATE TYPE notification_type AS ENUM (
  'sales_joined',
  'director_joined',
  'visit_logged',
  'visit_for_call_center'
);

CREATE TYPE call_status AS ENUM (
  'pending',
  'contacted',
  'no_answer',
  'callback',
  'completed',
  'not_interested'
);

-- ---------------------------------------------------------------------------
-- 2. Users (manager → director → sales hierarchy)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role user_role NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  -- Public code others enter when registering (managers & directors)
  unique_code TEXT UNIQUE,
  -- Director reports to this manager
  manager_id UUID REFERENCES users (id) ON DELETE SET NULL,
  -- Sales reports to this director
  director_id UUID REFERENCES users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT users_manager_role_check CHECK (
    (role = 'manager' AND manager_id IS NULL AND director_id IS NULL)
    OR (role = 'director' AND manager_id IS NOT NULL AND director_id IS NULL)
    OR (role = 'sales' AND director_id IS NOT NULL)
    OR (role = 'call_center' AND manager_id IS NULL AND director_id IS NULL)
  ),
  CONSTRAINT users_code_by_role CHECK (
    (role IN ('manager', 'director') AND unique_code IS NOT NULL)
    OR (role IN ('sales', 'call_center'))
  )
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_manager_id ON users (manager_id);
CREATE INDEX IF NOT EXISTS idx_users_director_id ON users (director_id);
CREATE INDEX IF NOT EXISTS idx_users_unique_code ON users (unique_code);

-- ---------------------------------------------------------------------------
-- 3. Visits (logged by sales in the field)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rep_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  director_id UUID REFERENCES users (id) ON DELETE SET NULL,
  manager_id UUID REFERENCES users (id) ON DELETE SET NULL,
  business_name TEXT NOT NULL,
  sector business_sector NOT NULL,
  area TEXT NOT NULL,
  contact_name TEXT,
  vendor_phone TEXT,
  website TEXT,
  status visit_status NOT NULL,
  notes TEXT,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  synced_at TIMESTAMPTZ,
  sheet_synced_at TIMESTAMPTZ,
  call_status call_status NOT NULL DEFAULT 'pending',
  called_at TIMESTAMPTZ,
  call_notes TEXT,
  called_by UUID REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_visits_rep_id ON visits (rep_id);
CREATE INDEX IF NOT EXISTS idx_visits_director_id ON visits (director_id);
CREATE INDEX IF NOT EXISTS idx_visits_manager_id ON visits (manager_id);
CREATE INDEX IF NOT EXISTS idx_visits_visited_at ON visits (visited_at DESC);
CREATE INDEX IF NOT EXISTS idx_visits_status ON visits (status);
CREATE INDEX IF NOT EXISTS idx_visits_call_status ON visits (call_status);
CREATE INDEX IF NOT EXISTS idx_visits_created_at ON visits (created_at DESC);

-- ---------------------------------------------------------------------------
-- 4. Notifications (in-app alerts for directors & managers)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications (user_id, read)
  WHERE read = FALSE;

-- ---------------------------------------------------------------------------
-- 5. Password reset codes (SMS OTP for forgot password)
-- ---------------------------------------------------------------------------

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

-- ---------------------------------------------------------------------------
-- 6. Auto-update updated_at on users
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_updated_at ON users;
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- Server API uses service_role key (bypasses RLS).
-- RLS blocks direct browser access until we add policies in a later block.
-- ---------------------------------------------------------------------------

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_reset_codes ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Done! Run: npm run test:schema
-- ---------------------------------------------------------------------------
