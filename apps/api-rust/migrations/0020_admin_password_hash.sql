-- Migrasi 0020: Simpan hash Argon2id kata sandi Studio Admin di DB
ALTER TABLE studio_settings
    ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;
