-- Migrasi 0016: Kolom active_modules (JSONB) pada licenses_subscriptions untuk Add-On modular
ALTER TABLE licenses_subscriptions
  ADD COLUMN IF NOT EXISTS active_modules JSONB NOT NULL DEFAULT '[]'::jsonb;
