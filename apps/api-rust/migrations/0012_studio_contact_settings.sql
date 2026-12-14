-- Migrasi 0012: Pengaturan Kontak Resmi Admin (WhatsApp & Telegram Concierge)
CREATE TABLE IF NOT EXISTS studio_settings (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    admin_whatsapp TEXT NOT NULL DEFAULT '6281200000000',
    admin_telegram TEXT NOT NULL DEFAULT 'zerocode_studio',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO studio_settings (id, admin_whatsapp, admin_telegram)
VALUES (1, '6281200000000', 'zerocode_studio')
ON CONFLICT (id) DO NOTHING;
