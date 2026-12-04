-- Run this once in Supabase SQL Editor (regular SQL query, not Logs).
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS about_you_path TEXT,
  ADD COLUMN IF NOT EXISTS tattooed_heart_path TEXT;