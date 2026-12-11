CREATE TABLE IF NOT EXISTS product_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    plan_code VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    billing_cycle VARCHAR(32) NOT NULL DEFAULT 'YEARLY',
    price_idr NUMERIC(14,2) NOT NULL DEFAULT 0,
    max_quota INT NOT NULL DEFAULT 1,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(40) UNIQUE NOT NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id),
    product_id UUID NOT NULL REFERENCES products(id),
    plan_id UUID REFERENCES product_plans(id),
    customer_name VARCHAR(160) NOT NULL,
    pic_name VARCHAR(120) NOT NULL,
    pic_phone VARCHAR(40) NOT NULL,
    pic_email VARCHAR(160) NOT NULL,
    city VARCHAR(100) NOT NULL DEFAULT 'Indonesia',
    promo_code VARCHAR(40),
    subtotal_amount NUMERIC(14,2) NOT NULL,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(14,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'TRANSFER_BANK',
    payment_proof_note TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING_PAYMENT',
    invoice_id UUID REFERENCES invoices_payments(id),
    license_id UUID REFERENCES licenses_subscriptions(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS product_releases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    version VARCHAR(32) NOT NULL,
    platform VARCHAR(40) NOT NULL DEFAULT 'WINDOWS_LINUX_WEB',
    release_notes TEXT NOT NULL,
    download_url TEXT NOT NULL,
    is_latest BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed paket harga resmi awal untuk 4 produk ZEROCODE
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'PAPARU-STARTER', 'Paparu POS Outlet Starter', 'ONE_TIME', 2500000, 1,
       '["1 Outlet / Kasir Utama", "Manajemen Meja & Dapur", "Struk Termal & Laporan Harian", "Lisensi Jual Putus Permanen"]'::jsonb, TRUE
FROM products WHERE slug = 'paparu-pos'
ON CONFLICT (plan_code) DO NOTHING;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'TIRTA-KTV-PRO', 'Tirta POS Lounge & KTV Suite', 'ONE_TIME', 4500000, 1,
       '["Billing Durasi Room Otomatis", "Order F&B Terintegrasi Room", "Manajemen Paket & Happy Hour", "Lisensi Jual Putus Permanen"]'::jsonb, TRUE
FROM products WHERE slug = 'tirta-pos'
ON CONFLICT (plan_code) DO NOTHING;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'RAPORIN-SCHOOL-1Y', 'Raporin Sekolah (1 Tahun Ajaran)', 'YEARLY', 1800000, 1,
       '["Kurikulum Merdeka & SMK Lengkap", "Offline-First & Sync Cloud", "Cetak Rapor A4/F4 Otomatis", "Update Regulasi Kemendikbud"]'::jsonb, TRUE
FROM products WHERE slug = 'raporin'
ON CONFLICT (plan_code) DO NOTHING;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'SAKTI-SIMS-1Y', 'Sakti SIMS Terpadu (1 Tahun)', 'YEARLY', 3200000, 1,
       '["Data Induk Siswa, GTK & Mutasi", "Presensi & Administrasi Akademik", "Dashboard Kepala Sekolah", "Dukungan Teknis Prioritas"]'::jsonb, TRUE
FROM products WHERE slug = 'sakti-sims'
ON CONFLICT (plan_code) DO NOTHING;
