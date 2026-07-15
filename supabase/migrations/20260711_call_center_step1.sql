-- STEP 1 of 2 — Run this FIRST, alone, then click Run.
-- Wait for success before running 20260711_call_center_step2.sql

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'call_center';
