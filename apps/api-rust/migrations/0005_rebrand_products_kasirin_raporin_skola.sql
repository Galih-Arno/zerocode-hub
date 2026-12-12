-- Migrasi 0004: Penyelarasan 3 Produk Utama Komersial ZEROCODE (KASIRIN, RAPORIN, SKOLA)

-- 1. Ubah paparu-pos menjadi KASIRIN (All-in-One POS Retail, F&B, & Room Karaoke Billing)
UPDATE products
SET slug = 'kasirin',
    name = 'KASIRIN',
    category = 'POS & HOSPITALITY',
    tagline = 'Kasir sat-set offline-first untuk Kedai Kopi, Resto, Ritel, hingga Room Karaoke & Lounge.',
    description = 'Satu aplikasi POS serba bisa dengan dua mode siap pakai: kasir cepat & kontrol stok F&B untuk kafe/resto, serta timer durasi ruangan, happy hour, dan billing F&B terpadu untuk karaoke & lounge.',
    is_active = TRUE
WHERE slug = 'paparu-pos';

-- 2. Nonaktifkan tirta-pos karena seluruh fitur Room & KTV Billing sudah terintegrasi ke dalam KASIRIN
UPDATE products
SET is_active = FALSE
WHERE slug = 'tirta-pos';

UPDATE product_plans
SET is_active = FALSE
WHERE plan_code = 'TIRTA-KTV-PRO';

-- 3. Perbarui paket harga KASIRIN (Retail/F&B & Hospitality Room Billing)
UPDATE product_plans
SET plan_code = 'KASIRIN-PRO-1Y',
    name = 'KASIRIN Pro All-in-One (1 Tahun)',
    billing_cycle = 'YEARLY',
    price_idr = 2200000,
    features = '["Mode Kasir F&B/Retail + Room Karaoke Timer", "Offline-First & Auto Cloud Sync", "Manajemen Stok Resep & Happy Hour", "Dukungan Teknis & Update Fitur"]'::jsonb,
    is_popular = TRUE,
    is_active = TRUE
WHERE plan_code = 'PAPARU-STARTER';

INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'KASIRIN-PERPETUAL', 'KASIRIN Jual Putus (Lisensi Permanen)', 'ONE_TIME', 4200000, 1,
       '["Sekali Bayar Hak Pakai Selamanya", "Mode F&B/Retail & Room Billing Lengkap", "Bisa Server Lokal Maupun Cloud Mandiri", "Pendampingan Instalasi Awal"]'::jsonb, FALSE
FROM products WHERE slug = 'kasirin'
ON CONFLICT (plan_code) DO NOTHING;

-- 4. Standarkan nama produk RAPORIN
UPDATE products
SET name = 'RAPORIN',
    category = 'AKADEMIK & E-RAPOR',
    tagline = 'Sistem e-rapor Kurikulum Merdeka & SMK dengan alur kerja offline-first tanpa drama Excel.',
    description = 'Memudahkan guru mapel, wali kelas, kurikulum, dan kepala sekolah mengelola asesmen, deskripsi otomatis, leger nilai, hingga cetak dokumen rapor PDF terstandar.',
    is_active = TRUE
WHERE slug = 'raporin';

UPDATE product_plans
SET name = 'RAPORIN Sekolah (1 Tahun Ajaran)',
    is_active = TRUE
WHERE plan_code = 'RAPORIN-SCHOOL-1Y';

-- 5. Ubah sakti-sims menjadi SKOLA (Sistem Informasi Manajemen Sekolah)
UPDATE products
SET slug = 'skola',
    name = 'SKOLA',
    category = 'MANAJEMEN SEKOLAH',
    tagline = 'Pusat data induk siswa, rombongan belajar, mutasi, PTK, dan administrasi sekolah modern.',
    description = 'Menyatukan pendataan siswa, pembagian rombel, mutasi akademik, dan arsip tata usaha sekolah dalam satu ekosistem ringkas yang terintegrasi penuh dengan RAPORIN.',
    is_active = TRUE
WHERE slug = 'sakti-sims';

UPDATE product_plans
SET plan_code = 'SKOLA-SCHOOL-1Y',
    name = 'SKOLA Terpadu (1 Tahun Ajaran)',
    is_active = TRUE
WHERE plan_code = 'SAKTI-SIMS-1Y';
