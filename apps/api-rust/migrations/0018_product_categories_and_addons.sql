-- Migrasi 0018: Arsitektur À La Carte, Kategori Sub-Bidang & Harga Add-On Satuan (2026)

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS sub_categories JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS product_addons (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id        UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  code              TEXT NOT NULL,
  name              TEXT NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  category_tags     JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_monthly_idr NUMERIC(12,2) NOT NULL DEFAULT 0,
  price_yearly_idr  NUMERIC(12,2) NOT NULL DEFAULT 0,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order        INT NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, code)
);

CREATE INDEX IF NOT EXISTS idx_product_addons_product ON product_addons(product_id, sort_order);

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS selected_category TEXT,
  ADD COLUMN IF NOT EXISTS selected_modules JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 1. Seed sub_categories pada ke-6 produk payung
UPDATE products SET sub_categories = '[
  {"code":"fnb","label":"F&B / Kafe & Resto"},
  {"code":"karaoke","label":"Karaoke / Lounge / Billiard"},
  {"code":"retail","label":"Ritel / UMKM / Minimarket"},
  {"code":"jasa","label":"Jasa (Laundry / Barber / Bengkel)"},
  {"code":"all","label":"Semua / Custom"}
]'::jsonb WHERE slug = 'kasirin';

UPDATE products SET sub_categories = '[
  {"code":"paud","label":"PAUD / TK / LKP"},
  {"code":"sd","label":"SD / MI"},
  {"code":"smp","label":"SMP / MTs"},
  {"code":"sma","label":"SMA / MA"},
  {"code":"smk","label":"SMK / Vokasi"}
]'::jsonb WHERE slug = 'skola';

UPDATE products SET sub_categories = '[
  {"code":"umkm","label":"UMKM & Startup"},
  {"code":"korporasi","label":"Perusahaan / Korporasi"},
  {"code":"instansi","label":"Instansi / Yayasan / Lembaga"}
]'::jsonb WHERE slug = 'kantorin';

UPDATE products SET sub_categories = '[
  {"code":"rtrw","label":"RT/RW Net & BUMDes"},
  {"code":"isp","label":"ISP Lokal & Managed"}
]'::jsonb WHERE slug = 'netin';

UPDATE products SET sub_categories = '[
  {"code":"klinik","label":"Klinik Pratama"},
  {"code":"praktik","label":"Praktik Bidan / Dokter"},
  {"code":"apotek","label":"Apotek / Toko Obat"}
]'::jsonb WHERE slug = 'klinikin';

UPDATE products SET sub_categories = '[
  {"code":"kos","label":"Kos & Kontrakan"},
  {"code":"rental","label":"Rental Kendaraan / Alat"}
]'::jsonb WHERE slug = 'sewain';

-- 2. Seed add-on À La Carte (harga awal hasil riset pasar Indonesia 2026, tahunan = 10x bulanan)
WITH seed(product_slug, code, name, description, category_tags, price_m, price_y, sort_order) AS (
  VALUES
    -- KASIRIN
    ('kasirin','pos_dasar','Kasir & Struk','Transaksi cepat, cetak struk termal, multi-metode bayar (tunai/QRIS/transfer) & tutup shift.','["fnb","karaoke","retail","jasa"]'::jsonb,50000,500000,10),
    ('kasirin','meja_dapur','Meja & Dapur (F&B)','Denah meja, open bill, split bill & layar/struk pesanan dapur otomatis.','["fnb","karaoke"]'::jsonb,45000,450000,20),
    ('kasirin','room_timer','Billing Room & Timer','Hitung durasi ruang otomatis, tarif happy hour & tagihan F&B per room.','["karaoke"]'::jsonb,65000,650000,30),
    ('kasirin','stok_resep','Stok & Resep (HPP)','Kontrol bahan baku, pemotongan stok otomatis dari resep & peringatan stok menipis.','["fnb","karaoke"]'::jsonb,40000,400000,40),
    ('kasirin','stok_retail','Stok Unit & Opname','Stok barang per unit/satuan, barcode, stok opname & riwayat mutasi barang.','["retail","jasa"]'::jsonb,35000,350000,50),
    ('kasirin','antrean_order','Antrean Order & Komisi','Pelacakan status pengerjaan jasa/servis & perhitungan komisi staf otomatis.','["jasa"]'::jsonb,40000,400000,60),
    ('kasirin','pembukuan','Pembukuan & Laba Rugi','Arus kas masuk/keluar, biaya operasional, piutang/utang supplier & laporan laba bersih.','["fnb","karaoke","retail","jasa"]'::jsonb,35000,350000,70),
    ('kasirin','absensi_staf','Absensi & Shift Staf','Jadwal shift kerja, presensi masuk/pulang & rekap lembur karyawan outlet.','["fnb","karaoke","retail","jasa"]'::jsonb,30000,300000,80),
    ('kasirin','member_promo','Member & Promo','Poin loyalitas pelanggan, voucher diskon & harga khusus member.','["fnb","karaoke","retail"]'::jsonb,25000,250000,90),
    ('kasirin','multi_cabang','Multi-Cabang','Pantau omzet, stok & perbandingan performa banyak outlet dari satu dashboard owner.','["fnb","karaoke","retail","jasa"]'::jsonb,50000,500000,100),
    ('kasirin','wa_notif','Notifikasi WhatsApp','Kirim info pesanan selesai, struk digital & pengingat pelanggan via WhatsApp.','["jasa"]'::jsonb,25000,250000,110),

    -- SKOLA
    ('skola','raporin','RAPORIN (E-Rapor & Jurnal)','Nilai Kurikulum Merdeka, deskripsi otomatis, leger, jurnal guru harian & cetak PDF rapor.','["smp","sma","smk"]'::jsonb,95000,950000,10),
    ('skola','raporin_sd','E-Rapor Dasar (SD/MI)','Pengolahan nilai fase dasar SD/MI, deskripsi capaian & cetak rapor rapi.','["sd"]'::jsonb,65000,650000,20),
    ('skola','penilaian_perkembangan','Penilaian Perkembangan','Catatan anekdot, ceklis perkembangan anak & portofolio laporan PAUD/TK.','["paud"]'::jsonb,45000,450000,30),
    ('skola','pkl_ukk','PKL & UKK Vokasi','Penempatan DUDI, jurnal harian magang, penilaian industri & uji kompetensi SMK.','["smk"]'::jsonb,50000,500000,40),
    ('skola','absensi','Absensi & Presensi','Rekap kehadiran harian siswa & guru (sakit, izin, alpa) per kelas/mapel.','["paud","sd","smp","sma","smk"]'::jsonb,35000,350000,50),
    ('skola','jadwal','Penjadwalan Pelajaran','Susun jadwal pelajaran, beban jam guru & deteksi bentrok ruang/guru.','["sd","smp","sma","smk"]'::jsonb,30000,300000,60),
    ('skola','kesiswaan','Kesiswaan & BK','Poin pelanggaran/prestasi, catatan bimbingan konseling, izin keluar & mutasi siswa.','["smp","sma","smk"]'::jsonb,35000,350000,70),
    ('skola','keuangan','Keuangan & SPP','Tagihan SPP/iuran, cicilan, kwitansi, tunggakan & buku kas sekolah.','["paud","sd","smp","sma","smk"]'::jsonb,50000,500000,80),
    ('skola','ppdb','PPDB Online','Formulir pendaftaran siswa baru, seleksi, verifikasi berkas & impor ke data induk.','["paud","sd","smp","sma","smk"]'::jsonb,40000,400000,90),
    ('skola','wa_notif','Notifikasi WhatsApp','Pengingat tagihan SPP, info ketidakhadiran siswa & pengumuman wali murid via WA.','["paud","sd","smp","sma","smk"]'::jsonb,25000,250000,100),

    -- KANTORIN
    ('kantorin','persuratan','Arsip & Disposisi Surat','Agenda surat masuk/keluar, penomoran otomatis, disposisi pimpinan & arsip digital.','["korporasi","instansi"]'::jsonb,50000,500000,10),
    ('kantorin','absensi_tim','Absensi, Cuti & Shift','Presensi pegawai, pengajuan cuti/izin, lembur & rekap bulanan siap cetak.','["umkm","korporasi","instansi"]'::jsonb,45000,450000,20),
    ('kantorin','tugas_proyek','Tugas & Laporan Harian','Penugasan tim, progres harian, tenggat waktu & ringkasan kinerja divisi.','["umkm","korporasi"]'::jsonb,40000,400000,30),
    ('kantorin','keuangan_kantor','Kas Kecil & Reimburse','Kas kecil, pengajuan reimburse operasional, bukti nota & laporan kas bulanan.','["umkm","korporasi","instansi"]'::jsonb,45000,450000,40),
    ('kantorin','aset_inventaris','Aset & Inventaris','Pendataan barang kantor, peminjaman aset, jadwal servis & berita acara serah terima.','["korporasi","instansi"]'::jsonb,40000,400000,50),
    ('kantorin','dokumen_resmi','Template Surat & SPPD','Cetak surat resmi, SPPD, berita acara & kop surat instansi otomatis (A4).','["korporasi","instansi"]'::jsonb,35000,350000,60),

    -- NETIN (Roadmap)
    ('netin','pelanggan_billing','Billing Pelanggan','Data pelanggan bulanan, paket kecepatan, jatuh tempo & status pembayaran.','["rtrw","isp"]'::jsonb,50000,500000,10),
    ('netin','isolir_wa','Pengingat & Isolir WA','Tagihan otomatis ke WhatsApp & penandaan/isolir jadwal menunggak.','["rtrw","isp"]'::jsonb,30000,300000,20),
    ('netin','voucher_wifi','Voucher & Hotspot','Kelola paket voucher WiFi, batch cetak kode & rekap penjualan reseller.','["rtrw"]'::jsonb,35000,350000,30),
    ('netin','tiket_teknisi','Tiket Gangguan Teknisi','Laporan gangguan pelanggan, penugasan teknisi lapangan & riwayat perbaikan.','["rtrw","isp"]'::jsonb,35000,350000,40),
    ('netin','kas_netin','Keuangan & Arus Kas','Rekap pemasukan tagihan/voucher, biaya bandwidth & laba bersih bulanan.','["rtrw","isp"]'::jsonb,30000,300000,50),
    ('netin','multi_area','Multi-Area / POP','Pantau pelanggan, teknisi & arus kas lintas wilayah/POP dalam satu panel.','["isp"]'::jsonb,50000,500000,60),

    -- KLINIKIN (Roadmap)
    ('klinikin','antrean','Pendaftaran & Antrean','Registrasi pasien, nomor antrean poli & riwayat kunjungan.','["klinik","praktik"]'::jsonb,40000,400000,10),
    ('klinikin','rekam_medis','Rekam Medis Ringan','Catatan keluhan, diagnosa, tindakan & riwayat alergi pasien.','["klinik","praktik"]'::jsonb,75000,750000,20),
    ('klinikin','apotek_stok','Apotek & Stok Obat','Resep, stok obat, peringatan kedaluwarsa & kartu stok keluar/masuk.','["klinik","apotek"]'::jsonb,50000,500000,30),
    ('klinikin','kasir_klinik','Kasir & Kwitansi','Pembayaran tindakan/obat, kwitansi resmi & tutup kas harian.','["klinik","praktik","apotek"]'::jsonb,35000,350000,40),
    ('klinikin','kontrol_wa','Pengingat Kontrol WA','Notifikasi jadwal kontrol ulang, imunisasi/periksa rutin via WhatsApp.','["klinik","praktik"]'::jsonb,25000,250000,50),
    ('klinikin','pembukuan_apotek','Pembukuan Apotek','Rekap omzet obat, pembelian PBF/supplier & laporan laba bersih apotek.','["apotek"]'::jsonb,35000,350000,60),

    -- SEWAIN (Roadmap)
    ('sewain','unit_penghuni','Unit & Penghuni','Status kamar/unit (kosong/terisi/booking), data KTP & masa sewa.','["kos","rental"]'::jsonb,40000,400000,10),
    ('sewain','meteran','Meteran Listrik & Air','Catat angka kWh/PDAM tiap periode & hitung tagihan otomatis.','["kos"]'::jsonb,30000,300000,20),
    ('sewain','jaminan_kontrak','Kontrak & Deposit Jaminan','Surat perjanjian sewa, status jaminan/deposit & berita acara serah terima.','["rental"]'::jsonb,30000,300000,30),
    ('sewain','tagihan_wa','Tagihan Sewa & WA','Invoice sewa bulanan otomatis & pengingat jatuh tempo ke WA penyewa.','["kos","rental"]'::jsonb,25000,250000,40),
    ('sewain','kas_properti','Pembukuan & Perawatan','Biaya perbaikan unit, deposit jaminan, arus kas & laba bersih per properti.','["kos","rental"]'::jsonb,35000,350000,50)
)
INSERT INTO product_addons (product_id, code, name, description, category_tags, price_monthly_idr, price_yearly_idr, sort_order)
SELECT p.id, s.code, s.name, s.description, s.category_tags, s.price_m, s.price_y, s.sort_order
FROM seed s
JOIN products p ON p.slug = s.product_slug
ON CONFLICT (product_id, code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  category_tags = EXCLUDED.category_tags,
  price_monthly_idr = EXCLUDED.price_monthly_idr,
  price_yearly_idr = EXCLUDED.price_yearly_idr,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();
