-- Migrasi 0010: Akun Pelanggan Institusi, Bukti Transfer Visual, & Hub Rilis Aplikasi

CREATE TABLE IF NOT EXISTS customer_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '-',
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_users_org ON customer_users(organization_id);

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS customer_user_id UUID REFERENCES customer_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS proof_image_data TEXT,
  ADD COLUMN IF NOT EXISTS sender_bank TEXT,
  ADD COLUMN IF NOT EXISTS sender_name TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_customer_user ON orders(customer_user_id);

CREATE TABLE IF NOT EXISTS product_releases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  version TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'Windows / Linux / Web',
  download_url TEXT NOT NULL,
  sha256_checksum TEXT NOT NULL DEFAULT 'PENDING-BUILD-HASH',
  release_notes TEXT NOT NULL DEFAULT '',
  is_latest BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, version)
);

ALTER TABLE product_releases
  ADD COLUMN IF NOT EXISTS platform TEXT NOT NULL DEFAULT 'Windows / Linux / Web',
  ADD COLUMN IF NOT EXISTS sha256_checksum TEXT NOT NULL DEFAULT 'PENDING-BUILD-HASH',
  ADD COLUMN IF NOT EXISTS is_latest BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE product_releases SET download_url = '' WHERE download_url IS NULL;
ALTER TABLE product_releases ALTER COLUMN download_url SET DEFAULT '';
ALTER TABLE product_releases ALTER COLUMN download_url SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_product_releases_prod_ver ON product_releases(product_id, version);

INSERT INTO product_releases (product_id, version, platform, download_url, sha256_checksum, release_notes, is_latest)
SELECT id, 'v2.4.0-stable', 'Windows 10/11 (64-bit) & Linux', 'https://releases.zerocode.id/kasirin/KASIRIN-Setup-2.4.0.exe',
       'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
       'Preset KASIRIN Cafe, Karaoke Room Timer, & UMKM dengan mode offline-first sync.', TRUE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (product_id, version) DO NOTHING;

INSERT INTO product_releases (product_id, version, platform, download_url, sha256_checksum, release_notes, is_latest)
SELECT id, 'v1.8.2-stable', 'Windows / Linux / Cloud Self-Hosted', 'https://releases.zerocode.id/kantorin/KANTORIN-Suite-1.8.2.zip',
       '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
       'Modul persuratan digital, disposisi pimpinan, absensi shift, dan arsip dokumen.', TRUE
FROM products WHERE slug = 'kantorin'
ON CONFLICT (product_id, version) DO NOTHING;

INSERT INTO product_releases (product_id, version, platform, download_url, sha256_checksum, release_notes, is_latest)
SELECT id, 'v3.2.0-kurmer', 'Windows 10/11 & Server Lokal Sekolah', 'https://releases.zerocode.id/raporin/RAPORIN-Kurmer-3.2.0.exe',
       '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
       'Mendukung format Rapor Kurikulum Merdeka & SMK terbaru + cetak PDF massal.', TRUE
FROM products WHERE slug = 'raporin'
ON CONFLICT (product_id, version) DO NOTHING;

INSERT INTO product_releases (product_id, version, platform, download_url, sha256_checksum, release_notes, is_latest)
SELECT id, 'v2.1.0-stable', 'Windows / Linux Server Sekolah', 'https://releases.zerocode.id/skola/SKOLA-SIMS-2.1.0.zip',
       'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
       'Database induk siswa, mutasi rombel, PTK, dan integrasi sinkronisasi RAPORIN.', TRUE
FROM products WHERE slug = 'skola'
ON CONFLICT (product_id, version) DO NOTHING;
