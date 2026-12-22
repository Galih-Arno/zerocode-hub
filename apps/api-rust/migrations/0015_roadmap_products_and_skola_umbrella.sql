UPDATE products
SET category = 'PENDIDIKAN & SEKOLAH',
    tagline = 'Satu payung manajemen sekolah dengan modul fleksibel: E-Rapor (RAPORIN), absensi, jadwal, kesiswaan, hingga keuangan.',
    description = 'SKOLA menyatukan data tunggal siswa, guru, rombel, dan tahun ajaran dengan hak akses jabatan ketat. Aktifkan modul sesuai kebutuhan—mulai dari RAPORIN untuk e-rapor Kurikulum Merdeka & jurnal guru harian—tanpa migrasi ulang.'
WHERE slug = 'skola';

-- Opsi B: RAPORIN masuk ke dalam payung SKOLA (tidak tampil sebagai kartu terpisah di halaman depan, data & lisensi lama tetap aman)
UPDATE products
SET name = 'RAPORIN',
    category = 'MODUL SKOLA',
    is_active = FALSE
WHERE slug = 'raporin';

INSERT INTO products (slug, name, category, tagline, description, demo_url, is_active)
VALUES
  ('netin', 'NETIN', 'ROADMAP • SEGERA HADIR',
   '[SEGERA HADIR] Billing otomatis RT/RW Net, ISP lokal, voucher WiFi, dan manajemen tiket gangguan teknisi.',
   'Kandidat produk baru ZEROCODE untuk pengusaha WiFi lokal & BUMDes desa: pencatatan pelanggan, pengingat jatuh tempo otomatis via WhatsApp, isolir terjadwal, dan laporan kas rapi.',
   '', TRUE),
  ('klinikin', 'KLINIKIN', 'ROADMAP • SEGERA HADIR',
   '[SEGERA HADIR] Operasional klinik pratama, praktik bidan, & apotek lokal yang aman dan terisolasi.',
   'Kandidat produk baru ZEROCODE untuk fasilitas kesehatan lokal: antrean pasien, rekam medis ringan, pengingat jadwal kontrol via WhatsApp, serta kontrol stok obat kedaluwarsa.',
   '', TRUE),
  ('sewain', 'SEWAIN', 'ROADMAP • SEGERA HADIR',
   '[SEGERA HADIR] Manajemen kos-kosan, kontrakan, dan rental unit dengan penagihan otomatis.',
   'Kandidat produk baru ZEROCODE untuk pemilik properti & rental: pantau unit kosong, catat meteran listrik/air, kirim tagihan sewa otomatis ke WhatsApp penghuni, dan rekap laba bersih.',
   '', TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  is_active = TRUE;
