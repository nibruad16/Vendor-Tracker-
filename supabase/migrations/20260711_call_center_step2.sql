-- STEP 2 of 2 — Run this AFTER step 1 succeeds.

-- Call status for visit follow-up queue
DO $$ BEGIN
  CREATE TYPE call_status AS ENUM (
    'pending',
    'contacted',
    'no_answer',
    'callback',
    'completed',
    'not_interested'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Visit call-tracking columns
ALTER TABLE visits
  ADD COLUMN IF NOT EXISTS call_status call_status NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS called_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS call_notes TEXT,
  ADD COLUMN IF NOT EXISTS called_by UUID REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_visits_call_status ON visits (call_status);
CREATE INDEX IF NOT EXISTS idx_visits_created_at ON visits (created_at DESC);

-- Relax user role constraints for call_center
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_manager_role_check;
ALTER TABLE users ADD CONSTRAINT users_manager_role_check CHECK (
  (role = 'manager' AND manager_id IS NULL AND director_id IS NULL)
  OR (role = 'director' AND manager_id IS NOT NULL AND director_id IS NULL)
  OR (role = 'sales' AND director_id IS NOT NULL)
  OR (role = 'call_center' AND manager_id IS NULL AND director_id IS NULL)
);

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_code_by_role;
ALTER TABLE users ADD CONSTRAINT users_code_by_role CHECK (
  (role IN ('manager', 'director') AND unique_code IS NOT NULL)
  OR (role IN ('sales', 'call_center'))
);
