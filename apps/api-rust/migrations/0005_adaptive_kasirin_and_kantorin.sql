-- Migrasi 0005: KASIRIN Adaptif (Cafe, Karaoke, UMKM/Custom) + Produk Baru KANTORIN

UPDATE products
SET category = 'POS ADAPTIF & HOSPITALITY',
    tagline = 'Satu kasir offline-first yang menyesuaikan usahamu: KASIRIN Cafe, KASIRIN Karaoke, hingga KASIRIN UMKM.',
    description = 'Platform POS modular dengan preset siap pakai—manajemen meja & resep F&B untuk kafe/resto, timer durasi room & happy hour untuk karaoke/lounge, serta kasir cepat & stok untuk UMKM maupun kebutuhan custom.',
    is_active = TRUE
WHERE slug = 'kasirin';

INSERT INTO products (slug, name, category, tagline, description, is_active)
VALUES (
  'kantorin',
  'KANTORIN',
  'MANAJEMEN KANTOR',
  'Kendali administrasi kantor, arsip surat, jadwal tim, dan laporan operasional harian dalam satu ruang kerja.',
  'Membantu perusahaan dan instansi merapikan alur persuratan, disposisi tugas, absensi & shift kerja, hingga rekap laporan operasional harian secara cepat tanpa tumpukan berkas manual.',
  TRUE
)
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    category = EXCLUDED.category,
    tagline = EXCLUDED.tagline,
    description = EXCLUDED.description,
    is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'KASIRIN-UMKM-1Y', 'KASIRIN UMKM & Retail (1 Tahun)', 'YEARLY', 1500000, 1,
       '["Preset Toko, Warung, & Usaha Mikro", "Kasir Cepat, Barcode & Stok Barang", "Mode Offline-First + Laporan Harian"]'::jsonb, FALSE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (plan_code) DO NOTHING;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'KASIRIN-KARAOKE-1Y', 'KASIRIN Karaoke & Lounge (1 Tahun)', 'YEARLY', 2400000, 1,
       '["Timer Durasi Room & Tarif Happy Hour", "Billing Room + Pesanan F&B Terpadu", "Anti Selisih Shift Kasir"]'::jsonb, FALSE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (plan_code) DO NOTHING;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'KANTORIN-OFFICE-1Y', 'KANTORIN Kantor & Perusahaan (1 Tahun)', 'YEARLY', 1800000, 1,
       '["Persuratan Digital, Disposisi & Arsip", "Jadwal Shift & Rekap Laporan Tim", "Akses Multi-Divisi & Dukungan Studio"]'::jsonb, TRUE
FROM products WHERE slug = 'kantorin'
ON CONFLICT (plan_code) DO NOTHING;
