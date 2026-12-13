import type { Product } from "../features/catalog/CatalogView";
import type { ProductPlan } from "../features/catalog/DirectCheckoutModal";

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "product-kasirin",
    slug: "kasirin",
    name: "KASIRIN",
    category: "POS ADAPTIF & HOSPITALITY",
    tagline: "Satu kasir offline-first yang menyesuaikan usahamu: KASIRIN Cafe, KASIRIN Karaoke, hingga KASIRIN UMKM.",
    description:
      "Platform POS modular dengan preset siap pakai—manajemen meja & resep F&B untuk kafe/resto, timer durasi room & happy hour untuk karaoke/lounge, serta kasir cepat & stok untuk UMKM maupun kebutuhan custom.",
    demo_url: "",
  },
  {
    id: "product-kantorin",
    slug: "kantorin",
    name: "KANTORIN",
    category: "MANAJEMEN KANTOR",
    tagline: "Kendali administrasi kantor, arsip surat, jadwal tim, dan laporan operasional harian dalam satu ruang kerja.",
    description:
      "Membantu perusahaan dan instansi merapikan alur persuratan, disposisi tugas, absensi & shift kerja, hingga rekap laporan operasional harian secara cepat dan terstruktur.",
    demo_url: "",
  },
  {
    id: "product-raporin",
    slug: "raporin",
    name: "RAPORIN",
    category: "AKADEMIK & E-RAPOR",
    tagline: "Sistem e-rapor Kurikulum Merdeka sekolah dengan alur kerja offline-first yang cepat dan akurat.",
    description:
      "Memudahkan guru mapel, wali kelas, kurikulum, dan kepala sekolah mengelola asesmen, deskripsi otomatis, leger nilai, hingga cetak dokumen rapor PDF terstandar.",
    demo_url: "",
  },
  {
    id: "product-skola",
    slug: "skola",
    name: "SKOLA",
    category: "MANAJEMEN SEKOLAH",
    tagline: "Pusat data induk siswa, rombongan belajar, mutasi, PTK, dan administrasi sekolah modern.",
    description:
      "Menyatukan pendataan siswa, pembagian rombel, mutasi akademik, dan arsip tata usaha sekolah dalam satu ekosistem ringkas yang terintegrasi penuh dengan RAPORIN.",
    demo_url: "",
  },
];

export const FALLBACK_PLANS: ProductPlan[] = [
  { id: "fp-kasirin-m", product_id: "product-kasirin", product_slug: "kasirin", product_name: "KASIRIN", plan_code: "KASIRIN-MONTHLY", name: "Kasirin Bulanan", billing_cycle: "MONTHLY", price_idr: 150000 },
  { id: "fp-kasirin-y", product_id: "product-kasirin", product_slug: "kasirin", product_name: "KASIRIN", plan_code: "KASIRIN-YEARLY", name: "Kasirin Tahunan", billing_cycle: "YEARLY", price_idr: 1500000, is_popular: true },
  { id: "fp-kasirin-o", product_id: "product-kasirin", product_slug: "kasirin", product_name: "KASIRIN", plan_code: "KASIRIN-ONETIME", name: "Kasirin Permanen", billing_cycle: "ONE_TIME", price_idr: 3500000 },
  { id: "fp-kantorin-m", product_id: "product-kantorin", product_slug: "kantorin", product_name: "KANTORIN", plan_code: "KANTORIN-MONTHLY", name: "Kantorin Bulanan", billing_cycle: "MONTHLY", price_idr: 200000 },
  { id: "fp-kantorin-y", product_id: "product-kantorin", product_slug: "kantorin", product_name: "KANTORIN", plan_code: "KANTORIN-YEARLY", name: "Kantorin Tahunan", billing_cycle: "YEARLY", price_idr: 2000000, is_popular: true },
  { id: "fp-kantorin-o", product_id: "product-kantorin", product_slug: "kantorin", product_name: "KANTORIN", plan_code: "KANTORIN-ONETIME", name: "Kantorin Permanen", billing_cycle: "ONE_TIME", price_idr: 4500000 },
  { id: "fp-raporin-y", product_id: "product-raporin", product_slug: "raporin", product_name: "RAPORIN", plan_code: "RAPORIN-YEARLY", name: "Raporin Sekolah (1 Tahun Ajaran)", billing_cycle: "YEARLY", price_idr: 1800000, is_popular: true },
  { id: "fp-raporin-o", product_id: "product-raporin", product_slug: "raporin", product_name: "RAPORIN", plan_code: "RAPORIN-ONETIME", name: "Raporin Permanen", billing_cycle: "ONE_TIME", price_idr: 4200000 },
  { id: "fp-skola-y", product_id: "product-skola", product_slug: "skola", product_name: "SKOLA", plan_code: "SKOLA-YEARLY", name: "Skola Tahunan", billing_cycle: "YEARLY", price_idr: 2200000, is_popular: true },
  { id: "fp-skola-o", product_id: "product-skola", product_slug: "skola", product_name: "SKOLA", plan_code: "SKOLA-ONETIME", name: "Skola Permanen", billing_cycle: "ONE_TIME", price_idr: 5000000 },
];
