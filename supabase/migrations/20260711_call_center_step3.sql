-- STEP 3 — Run alone in Supabase SQL Editor (after step1 + step2).
-- Adds notification type used when a sales visit appears for call center.

ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'visit_for_call_center';
