-- 0001_init_zerocode_hub.sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(50) NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    demo_url TEXT,
    pricing_models JSONB NOT NULL DEFAULT '[]',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    org_type VARCHAR(50) NOT NULL,
    pic_name VARCHAR(120) NOT NULL,
    pic_phone VARCHAR(30) NOT NULL,
    pic_email VARCHAR(120) UNIQUE NOT NULL,
    city VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE licenses_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    license_key VARCHAR(64) UNIQUE NOT NULL,
    license_model VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL,
    max_quota JSONB NOT NULL DEFAULT '{}',
    valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    valid_until TIMESTAMPTZ,
    maintenance_until TIMESTAMPTZ,
    last_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_licenses_org ON licenses_subscriptions(organization_id);
CREATE INDEX idx_licenses_status ON licenses_subscriptions(status);

CREATE TABLE invoices_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    license_id UUID REFERENCES licenses_subscriptions(id),
    transaction_type VARCHAR(30) NOT NULL,
    items JSONB NOT NULL,
    total_amount NUMERIC(14, 2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    payment_method VARCHAR(50),
    payment_proof_url TEXT,
    due_date DATE NOT NULL,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoices_org_status ON invoices_payments(organization_id, status);

CREATE TABLE support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_code VARCHAR(30) UNIQUE NOT NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    category VARCHAR(30) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    attachment_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    resolution_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tickets_org_status ON support_tickets(organization_id, status);

CREATE TABLE product_releases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    version VARCHAR(30) NOT NULL,
    release_notes TEXT NOT NULL,
    download_url TEXT,
    is_critical BOOLEAN NOT NULL DEFAULT FALSE,
    released_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed 4 Produk Awal ZEROCODE
INSERT INTO products (slug, name, category, tagline, description, pricing_models) VALUES
('paparu-pos', 'Paparu POS', 'POS_FNB', 'Sistem Kasir Modern Cafe, Resto & Kedai Kopi', 'Aplikasi kasir cepat dengan manajemen meja, resep/stok bahan, struk termal, dan laporan laba rugi harian.', '[{"model":"ONE_TIME","label":"Lisensi Jual Putus"},{"model":"SUBSCRIPTION_ANNUAL","label":"Cloud & Maintenance Tahunan"}]'),
('tirta-pos', 'Tirta POS', 'POS_HOSPITALITY', 'Sistem Kasir & Billing Room Karaoke & Lounge', 'Pengelolaan durasi room otomatis, pemesanan F&B terintegrasi ke ruang karaoke, serta kontrol kasir anti-selisih.', '[{"model":"ONE_TIME","label":"Lisensi Jual Putus"},{"model":"SUBSCRIPTION_ANNUAL","label":"Cloud & Maintenance Tahunan"}]'),
('raporin', 'Raporin', 'EDTECH', 'Platform E-Rapor Multi-Sekolah Offline-First & Serverless', 'Pengolahan nilai Kurikulum Merdeka & SMK tanpa transfer file Excel manual, siap cetak A4/F4 dan berjalan lancar di HP, tablet, serta desktop.', '[{"model":"SUBSCRIPTION_ANNUAL","label":"Langganan Tahunan Sekolah"}]'),
('sakti-sims', 'Sakti SIMS', 'EDTECH', 'Sistem Informasi Manajemen Sekolah Terpadu', 'Pengelolaan data induk siswa, GTK, presensi, mutasi, dan administrasi akademik sekolah dalam satu platform terintegrasi.', '[{"model":"SUBSCRIPTION_ANNUAL","label":"Langganan Tahunan Institusi"}]');
