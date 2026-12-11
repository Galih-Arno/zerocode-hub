DELETE FROM product_plans WHERE plan_code IN ('PAPARU-STARTER', 'TIRTA-KTV-PRO', 'RAPORIN-SCHOOL-1Y', 'SAKTI-SIMS-1Y')
  AND id NOT IN (SELECT DISTINCT plan_id FROM orders WHERE plan_id IS NOT NULL);

-- PAPARU POS
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'PAPARU-MONTHLY', 'Langganan Bulanan', 'MONTHLY', 149000, 1, '["1 Kasir Utama", "Update Cloud Otomatis"]'::jsonb, FALSE FROM products WHERE slug = 'paparu-pos' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'PAPARU-YEARLY', 'Langganan Tahunan (Hemat 2 Bulan)', 'YEARLY', 1490000, 1, '["1 Kasir + Dapur", "Laporan Laba Rugi", "Support Prioritas"]'::jsonb, TRUE FROM products WHERE slug = 'paparu-pos' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'PAPARU-ONETIME', 'Jual Putus (Lisensi Permanen)', 'ONE_TIME', 3500000, 1, '["Hak Milik Selamanya", "Bisa Jalan Offline Lokal", "Tanpa Biaya Bulanan"]'::jsonb, FALSE FROM products WHERE slug = 'paparu-pos' ON CONFLICT (plan_code) DO NOTHING;

-- TIRTA POS
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'TIRTA-MONTHLY', 'Langganan Bulanan', 'MONTHLY', 249000, 1, '["Billing Room & F&B", "Update Cloud Otomatis"]'::jsonb, FALSE FROM products WHERE slug = 'tirta-pos' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'TIRTA-YEARLY', 'Langganan Tahunan (Hemat 2 Bulan)', 'YEARLY', 2490000, 1, '["Billing Durasi Otomatis", "Paket Happy Hour", "Support Prioritas"]'::jsonb, TRUE FROM products WHERE slug = 'tirta-pos' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'TIRTA-ONETIME', 'Jual Putus (Lisensi Permanen)', 'ONE_TIME', 5500000, 1, '["Hak Milik Selamanya", "Server Lokal Lounge/KTV", "Tanpa Biaya Tahunan"]'::jsonb, FALSE FROM products WHERE slug = 'tirta-pos' ON CONFLICT (plan_code) DO NOTHING;

-- RAPORIN
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'RAPORIN-MONTHLY', 'Langganan Bulanan', 'MONTHLY', 175000, 1, '["Akses Penuh E-Rapor", "Cocok Uji Coba Semester"]'::jsonb, FALSE FROM products WHERE slug = 'raporin' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'RAPORIN-YEARLY', 'Langganan 1 Tahun Ajaran', 'YEARLY', 1750000, 1, '["2 Semester Penuh", "Update Kurikulum Merdeka/SMK", "Offline-First & Sync"]'::jsonb, TRUE FROM products WHERE slug = 'raporin' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'RAPORIN-ONETIME', 'Jual Putus (Lisensi Sekolah Permanen)', 'ONE_TIME', 4500000, 1, '["Instalasi Server Sekolah", "Lisensi Aktif Selamanya", "Bebas Iuran Tahunan"]'::jsonb, FALSE FROM products WHERE slug = 'raporin' ON CONFLICT (plan_code) DO NOTHING;

-- SAKTI SIMS
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'SAKTI-MONTHLY', 'Langganan Bulanan', 'MONTHLY', 299000, 1, '["Modul Data Induk & Presensi", "Cloud Terkelola"]'::jsonb, FALSE FROM products WHERE slug = 'sakti-sims' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'SAKTI-YEARLY', 'Langganan 1 Tahun Ajaran', 'YEARLY', 2990000, 1, '["Semua Modul Akademik & GTK", "Dashboard Kepsek", "Support Prioritas"]'::jsonb, TRUE FROM products WHERE slug = 'sakti-sims' ON CONFLICT (plan_code) DO NOTHING;
INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, max_quota, features, is_popular)
SELECT id, 'SAKTI-ONETIME', 'Jual Putus (Lisensi Institusi Permanen)', 'ONE_TIME', 7500000, 1, '["Hak Milik Institusi", "Server Lokal/Cloud Mandiri", "Tanpa Biaya Berulang"]'::jsonb, FALSE FROM products WHERE slug = 'sakti-sims' ON CONFLICT (plan_code) DO NOTHING;
