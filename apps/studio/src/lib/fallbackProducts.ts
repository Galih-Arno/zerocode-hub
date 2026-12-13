import type { Product } from "../features/catalog/CatalogView";

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "product-kasirin",
    slug: "kasirin",
    name: "KASIRIN",
    category: "POS ADAPTIF & HOSPITALITY",
    tagline: "Satu Sistem Kasir POS Offline-First untuk Kafe, Karaoke, & UMKM.",
    description: "Platform kasir modular dengan preset siap pakai: manajemen meja & resep dapur untuk kafe/resto, penghitung durasi ruangan otomatis untuk karaoke/lounge, serta transaksi cepat dan kontrol stok untuk ritel UMKM.",
    demo_url: "",
  },
  {
    id: "product-kantorin",
    slug: "kantorin",
    name: "KANTORIN",
    category: "MANAJEMEN KANTOR",
    tagline: "Kendali Administrasi, Persuratan, & Operasional Tim dalam Satu Dasbor.",
    description: "Digitalisasi alur surat masuk-keluar, disposisi pimpinan, penjadwalan shift kerja, hingga rekap laporan harian perusahaan secara terstruktur tanpa tumpukan arsip manual.",
    demo_url: "",
  },
  {
    id: "product-raporin",
    slug: "raporin",
    name: "RAPORIN",
    category: "AKADEMIK & E-RAPOR",
    tagline: "Aplikasi E-Rapor Kurikulum Merdeka & SMK yang Cepat, Akurat, & Siap Offline.",
    description: "Memudahkan guru mata pelajaran, wali kelas, dan tim kurikulum mengelola asesmen, capaian kompetensi otomatis, leger nilai, hingga pencetakan rapor PDF terstandar.",
    demo_url: "",
  },
  {
    id: "product-skola",
    slug: "skola",
    name: "SKOLA",
    category: "MANAJEMEN SEKOLAH",
    tagline: "Sistem Informasi Sekolah Terpadu untuk Data Induk Siswa, Rombel, & PTK.",
    description: "Satukan pendataan peserta didik, pembagian rombongan belajar, mutasi akademik, dan arsip tata usaha sekolah dalam satu database rapi yang terhubung langsung dengan RAPORIN.",
    demo_url: "",
  },
];
