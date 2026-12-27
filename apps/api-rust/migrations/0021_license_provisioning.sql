-- Migrasi 0021: Status Provisioning VPS (PENDING -> PROVISIONING -> READY) & URL Instansi
ALTER TABLE licenses_subscriptions
  ADD COLUMN IF NOT EXISTS provisioning_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (provisioning_status IN ('PENDING', 'PROVISIONING', 'READY')),
  ADD COLUMN IF NOT EXISTS instance_url TEXT;
