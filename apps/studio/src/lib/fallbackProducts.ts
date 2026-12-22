import type { Product } from "../features/catalog/CatalogView";
export type ProductPlan = { id: string; product_id: string; product_slug: string; product_name: string; plan_code: string; name: string; billing_cycle: string; price_idr: number; is_popular?: boolean };

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "product-skola",
    slug: "skola",
    name: "SKOLA",
    category: "PENDIDIKAN & SEKOLAH",
    tagline: "Satu payung manajemen sekolah dengan modul fleksibel: E-Rapor (RAPORIN), absensi, jadwal, kesiswaan, hingga keuangan.",
    description:
      "SKOLA menyatukan data tunggal siswa, guru, rombel, dan tahun ajaran dengan hak akses jabatan ketat. Aktifkan modul sesuai kebutuhan—mulai dari RAPORIN untuk e-rapor Kurikulum Merdeka & jurnal guru harian—tanpa migrasi ulang.",
    demo_url: "",
  },
  {
    id: "product-kasirin",
    slug: "kasirin",
    name: "KASIRIN",
    category: "POS ADAPTIF & HOSPITALITY",
    tagline: "Satu mesin kasir yang menyesuaikan usahamu: KASIRIN Cafe, KASIRIN Karaoke, hingga KASIRIN UMKM.",
    description:
      "Platform POS modular dengan preset siap pakai—manajemen meja & resep F&B untuk kafe/resto, timer durasi room & happy hour untuk karaoke/lounge, serta kasir cepat & stok untuk UMKM.",
    demo_url: "",
  },
  {
    id: "product-kantorin",
    slug: "kantorin",
    name: "KANTORIN",
    category: "MANAJEMEN KANTOR",
    tagline: "Kendali administrasi kantor, arsip surat, jadwal tim, dan laporan operasional harian dalam satu ruang kerja.",
    description:
      "Membantu perusahaan dan instansi merapikan alur persuratan, disposisi tugas, absensi & shift kerja, hingga rekap laporan operasional harian secara cepat, terstruktur, dan didampingi penuh oleh tim ZEROCODE.",
    demo_url: "",
  },
  {
    id: "product-netin",
    slug: "netin",
    name: "NETIN",
    category: "ROADMAP • SEGERA HADIR",
    tagline: "[SEGERA HADIR] Billing otomatis RT/RW Net, ISP lokal, voucher WiFi, dan manajemen tiket gangguan teknisi.",
    description:
      "Kandidat produk baru ZEROCODE untuk pengusaha WiFi lokal & BUMDes desa: pencatatan pelanggan, pengingat jatuh tempo otomatis via WhatsApp, isolir terjadwal, dan laporan kas rapi.",
    demo_url: "",
  },
  {
    id: "product-klinikin",
    slug: "klinikin",
    name: "KLINIKIN",
    category: "ROADMAP • SEGERA HADIR",
    tagline: "[SEGERA HADIR] Operasional klinik pratama, praktik bidan, & apotek lokal yang aman dan terisolasi.",
    description:
      "Kandidat produk baru ZEROCODE untuk fasilitas kesehatan lokal: antrean pasien, rekam medis ringan, pengingat jadwal kontrol via WhatsApp, serta kontrol stok obat kedaluwarsa.",
    demo_url: "",
  },
  {
    id: "product-sewain",
    slug: "sewain",
    name: "SEWAIN",
    category: "ROADMAP • SEGERA HADIR",
    tagline: "[SEGERA HADIR] Manajemen kos-kosan, kontrakan, dan rental unit dengan penagihan otomatis.",
    description:
      "Kandidat produk baru ZEROCODE untuk pemilik properti & rental: pantau unit kosong, catat meteran listrik/air, kirim tagihan sewa otomatis ke WhatsApp penghuni, dan rekap laba bersih.",
    demo_url: "",
  },
];

export const FALLBACK_PLANS: ProductPlan[] = [
  { id: "fp-skola-1y", product_id: "product-skola", product_slug: "skola", product_name: "SKOLA", plan_code: "SKOLA-SCHOOL-1Y", name: "SKOLA Tahunan (Sekolah)", billing_cycle: "YEARLY", price_idr: 2400000, is_popular: true },
  { id: "fp-kasirin-umkm-1y", product_id: "product-kasirin", product_slug: "kasirin", product_name: "KASIRIN", plan_code: "KASIRIN-UMKM-1Y", name: "KASIRIN UMKM Tahunan", billing_cycle: "YEARLY", price_idr: 1500000 },
  { id: "fp-kasirin-pro-1y", product_id: "product-kasirin", product_slug: "kasirin", product_name: "KASIRIN", plan_code: "KASIRIN-PRO-1Y", name: "KASIRIN Pro / Cafe Tahunan", billing_cycle: "YEARLY", price_idr: 1800000, is_popular: true },
  { id: "fp-kasirin-karaoke-1y", product_id: "product-kasirin", product_slug: "kasirin", product_name: "KASIRIN", plan_code: "KASIRIN-KARAOKE-1Y", name: "KASIRIN Karaoke Tahunan", billing_cycle: "YEARLY", price_idr: 2000000 },
  { id: "fp-kantorin-1y", product_id: "product-kantorin", product_slug: "kantorin", product_name: "KANTORIN", plan_code: "KANTORIN-OFFICE-1Y", name: "KANTORIN Tahunan (Kantor)", billing_cycle: "YEARLY", price_idr: 2000000, is_popular: true },
];
