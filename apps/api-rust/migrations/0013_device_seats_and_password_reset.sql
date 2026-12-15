-- Migrasi 0013: Manajemen Aktivasi Perangkat (Device Seats) & Token Reset Sandi Pelanggan
ALTER TABLE licenses_subscriptions
    ADD COLUMN IF NOT EXISTS max_seats INT NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS license_activations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    license_id UUID NOT NULL REFERENCES licenses_subscriptions(id) ON DELETE CASCADE,
    machine_id TEXT NOT NULL,
    device_name TEXT NOT NULL DEFAULT 'Perangkat Klien',
    activated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (license_id, machine_id)
);

CREATE INDEX IF NOT EXISTS idx_license_activations_license ON license_activations(license_id);

CREATE TABLE IF NOT EXISTS customer_password_resets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES customer_users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_pw_resets_user ON customer_password_resets(user_id);
