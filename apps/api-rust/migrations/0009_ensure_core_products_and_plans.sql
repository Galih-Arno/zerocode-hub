-- Migrasi 0009: Idempotent Seed 4 Produk Komersial Utama & Seluruh Paket Harga ZEROCODE

INSERT INTO products (slug, name, category, tagline, description, is_active)
VALUES
  (
    'kasirin',
    'KASIRIN',
    'POS ADAPTIF & HOSPITALITY',
    'Satu kasir offline-first yang menyesuaikan usahamu: KASIRIN Cafe, KASIRIN Karaoke, hingga KASIRIN UMKM.',
    'Platform POS modular dengan preset siap pakai—manajemen meja & resep F&B untuk kafe/resto, timer durasi room & happy hour untuk karaoke/lounge, serta kasir cepat & stok untuk UMKM maupun kebutuhan custom.',
    TRUE
  ),
  (
    'kantorin',
    'KANTORIN',
    'MANAJEMEN KANTOR',
    'Kendali administrasi kantor, arsip surat, jadwal tim, dan laporan operasional harian dalam satu ruang kerja.',
    'Membantu perusahaan dan instansi merapikan alur persuratan, disposisi tugas, absensi & shift kerja, hingga rekap laporan operasional harian secara cepat tanpa tumpukan berkas manual.',
    TRUE
  ),
  (
    'raporin',
    'RAPORIN',
    'AKADEMIK & E-RAPOR',
    'Sistem e-rapor Kurikulum Merdeka & SMK dengan alur kerja offline-first tanpa drama Excel.',
    'Memudahkan guru mapel, wali kelas, kurikulum, dan kepala sekolah mengelola asesmen, deskripsi otomatis, leger nilai, hingga cetak dokumen rapor PDF terstandar.',
    TRUE
  ),
  (
    'skola',
    'SKOLA',
    'MANAJEMEN SEKOLAH',
    'Pusat data induk siswa, rombongan belajar, mutasi, PTK, dan administrasi sekolah modern.',
    'Menyatukan pendataan siswa, pembagian rombel, mutasi akademik, dan arsip tata usaha sekolah dalam satu ekosistem ringkas yang terintegrasi penuh dengan RAPORIN.',
    TRUE
  )
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    category = EXCLUDED.category,
    tagline = EXCLUDED.tagline,
    description = EXCLUDED.description,
    is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'KASIRIN-UMKM-1Y', 'KASIRIN UMKM & Retail (1 Tahun)', 'YEARLY', 1500000, 1,
       '["Preset Toko, Warung, & Usaha Mikro", "Kasir Cepat, Barcode & Stok Barang", "Mode Offline-First + Laporan Harian"]'::jsonb, FALSE, TRUE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'KASIRIN-PRO-1Y', 'KASIRIN Pro All-in-One (1 Tahun)', 'YEARLY', 2200000, 1,
       '["Mode Kasir F&B/Retail + Room Karaoke Timer", "Offline-First & Auto Cloud Sync", "Manajemen Stok Resep & Happy Hour", "Dukungan Teknis & Update Fitur"]'::jsonb, TRUE, TRUE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'KASIRIN-KARAOKE-1Y', 'KASIRIN Karaoke & Lounge (1 Tahun)', 'YEARLY', 2400000, 1,
       '["Timer Durasi Room & Tarif Happy Hour", "Billing Room + Pesanan F&B Terpadu", "Anti Selisih Shift Kasir"]'::jsonb, FALSE, TRUE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'KASIRIN-PERPETUAL', 'KASIRIN Jual Putus (Lisensi Permanen)', 'ONE_TIME', 4200000, 1,
       '["Sekali Bayar Hak Pakai Selamanya", "Mode F&B/Retail & Room Billing Lengkap", "Bisa Server Lokal Maupun Cloud Mandiri", "Pendampingan Instalasi Awal"]'::jsonb, FALSE, TRUE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'KANTORIN-OFFICE-1Y', 'KANTORIN Kantor & Perusahaan (1 Tahun)', 'YEARLY', 1800000, 1,
       '["Persuratan Digital, Disposisi & Arsip", "Jadwal Shift & Rekap Laporan Tim", "Akses Multi-Divisi & Dukungan Studio"]'::jsonb, TRUE, TRUE
FROM products WHERE slug = 'kantorin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'RAPORIN-MONTHLY', 'RAPORIN Langganan Bulanan', 'MONTHLY', 175000, 1,
       '["Akses Penuh E-Rapor Kurikulum Merdeka & SMK", "Cocok Uji Coba Semester"]'::jsonb, FALSE, TRUE
FROM products WHERE slug = 'raporin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'RAPORIN-SCHOOL-1Y', 'RAPORIN Sekolah (1 Tahun Ajaran)', 'YEARLY', 1800000, 1,
       '["Kurikulum Merdeka & SMK Lengkap", "Offline-First & Sync Cloud", "Cetak Rapor A4/F4 Otomatis"]'::jsonb, TRUE, TRUE
FROM products WHERE slug = 'raporin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'RAPORIN-ONETIME', 'RAPORIN Jual Putus (Lisensi Sekolah Permanen)', 'ONE_TIME', 4500000, 1,
       '["Instalasi Server Sekolah", "Lisensi Aktif Selamanya", "Bebas Iuran Tahunan"]'::jsonb, FALSE, TRUE
FROM products WHERE slug = 'raporin'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular, is_active)
SELECT id, 'SKOLA-SCHOOL-1Y', 'SKOLA Terpadu (1 Tahun Ajaran)', 'YEARLY', 2900000, 1,
       '["Semua Modul Akademik & GTK", "Dashboard Kepala Sekolah", "Dukungan Teknis Prioritas"]'::jsonb, TRUE, TRUE
FROM products WHERE slug = 'skola'
ON CONFLICT (plan_code) DO UPDATE SET is_active = TRUE;
