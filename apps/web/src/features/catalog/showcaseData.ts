import { Building2, GraduationCap, Store } from "lucide-react";

export const USE_CASES = [
  {
    icon: Store,
    tag: "KAFE, KARAOKE & UMKM",
    title: "KASIRIN Adaptif Sesuai Jenis Usaha",
    problem: "Setiap lini usaha memiliki alur kasir berbeda—kedai kopi membutuhkan manajemen meja dan stok bahan, karaoke memerlukan penghitung durasi ruang, sedangkan UMKM butuh kasir yang ringkas.",
    solution:
      "KASIRIN menghadirkan mode khusus (KASIRIN Kafe, KASIRIN Karaoke, KASIRIN UMKM, hingga Custom) dalam satu mesin kasir offline-first yang responsif dan mencegah selisih tutup kasir.",
    headerBg: "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white",
    pill: "bg-amber-300 text-slate-950 border-slate-950",
  },
  {
    icon: Building2,
    tag: "PERUSAHAAN & INSTANSI",
    title: "KANTORIN untuk Administrasi & Tim",
    problem: "Surat-menyurat, disposisi pimpinan, jadwal tim, dan laporan harian sering tercecer di berbagai aplikasi percakapan maupun folder terpisah.",
    solution:
      "KANTORIN memusatkan persuratan digital, pelacakan tugas tim, arsip dokumen, dan rekap operasional dalam satu ruang kerja yang mudah dipantau kapan saja.",
    headerBg: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white",
    pill: "bg-pink-300 text-slate-950 border-slate-950",
  },
  {
    icon: GraduationCap,
    tag: "SATUAN PENDIDIKAN",
    title: "RAPORIN & SKOLA untuk Sekolah",
    problem: "Rekap nilai dari puluhan guru mata pelajaran dan pembaruan data induk siswa sering memakan waktu lama saat mendekati masa pembagian rapor.",
    solution:
      "Data induk siswa di SKOLA terhubung otomatis dengan pengisian nilai guru di RAPORIN, menghasilkan rekap leger dan dokumen PDF Kurikulum Merdeka dalam hitungan detik.",
    headerBg: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white",
    pill: "bg-lime-300 text-slate-950 border-slate-950",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Sejak beralih ke RAPORIN, rekap nilai dari seluruh guru mata pelajaran langsung tersusun otomatis ke wali kelas. Proses pencetakan rapor Kurikulum Merdeka selesai jauh lebih cepat dan minim kesalahan input.",
    author: "Filma Andriani",
    role: "Tim Kurikulum & Operator Akademik",
    org: "Sekolah Mitra",
    app: "RAPORIN",
    cardBg: "bg-amber-50",
    badgeBg: "bg-amber-300 text-slate-950",
    appBg: "bg-emerald-600 text-white",
  },
  {
    quote:
      "KASIRIN Kafe membuat alur pesanan dari kasir ke dapur berjalan jauh lebih tertib. Saat jam sibuk atau koneksi internet menurun, transaksi tetap lancar tanpa antrean panjang dan stok harian langsung terhitung.",
    author: "Mas Adam",
    role: "Owner & Operational Lead",
    org: "Usaha Kafe & Kuliner",
    app: "KASIRIN Kafe",
    cardBg: "bg-indigo-50",
    badgeBg: "bg-lime-300 text-slate-950",
    appBg: "bg-indigo-600 text-white",
  },
  {
    quote:
      "Durasi penggunaan ruangan dan pesanan F&B kini tercatat otomatis dalam satu tagihan yang presisi lewat KASIRIN Karaoke. Selisih kasir saat pergantian shift tidak lagi terjadi.",
    author: "Ketut",
    role: "Pengelola Operasional Venue",
    org: "Usaha Hiburan & Ruangan",
    app: "KASIRIN Karaoke",
    cardBg: "bg-cyan-50",
    badgeBg: "bg-cyan-300 text-slate-950",
    appBg: "bg-cyan-600 text-white",
  },
  {
    quote:
      "KANTORIN membantu tim internal kami menertibkan alur persuratan, pelaporan harian, dan koordinasi antar-divisi dalam satu sistem yang ringan dan mudah dipahami.",
    author: "Pimpinan Operasional",
    role: "Chief Executive Officer",
    org: "Perusahaan Mitra",
    app: "KANTORIN",
    cardBg: "bg-fuchsia-50",
    badgeBg: "bg-fuchsia-300 text-slate-950",
    appBg: "bg-fuchsia-600 text-white",
  },
  {
    quote:
      "Pengelolaan data induk siswa, mutasi rombel, hingga rekap rapor di sekolah kami kini jauh lebih tertib dan transparan. Seluruh guru dapat mengoperasikannya dengan nyaman.",
    author: "Kepala Sekolah",
    role: "Pimpinan Satuan Pendidikan",
    org: "Sekolah Mitra",
    app: "SKOLA & RAPORIN",
    cardBg: "bg-emerald-50",
    badgeBg: "bg-lime-300 text-slate-950",
    appBg: "bg-teal-600 text-white",
  },
  {
    quote:
      "Tampilan KASIRIN UMKM sangat ringkas dan menyesuaikan kebutuhan toko kami tanpa menu yang membingungkan. Respons dukungan teknis dari tim ZEROCODE juga sangat cepat.",
    author: "Nadia Putri",
    role: "Pemilik Usaha Ritel",
    org: "Usaha Kecil & Menengah",
    app: "KASIRIN UMKM",
    cardBg: "bg-rose-50",
    badgeBg: "bg-amber-300 text-slate-950",
    appBg: "bg-rose-600 text-white",
  },
];

export const FAQS = [
  {
    q: "Apa bedanya paket Langganan (Bulanan/Tahunan) dan Jual Putus (Permanen)?",
    a: "Paket Langganan memberi Anda akses terkelola dan pembaruan fitur otomatis selama masa aktif berjalan. Paket Jual Putus cukup dibayar satu kali untuk hak pakai permanen di server lokal instansi maupun cloud mandiri tanpa biaya berulang.",
  },
  {
    q: "Apakah aplikasi tetap berjalan jika koneksi internet di lokasi terputus?",
    a: "Ya. Seluruh lini aplikasi ZEROCODE dibangun dengan arsitektur offline-first—transaksi kasir dan pengisian nilai tetap berjalan normal saat offline, lalu otomatis tersinkronisasi ketika jaringan internet kembali terhubung.",
  },
  {
    q: "Berapa lama lisensi aktif setelah konfirmasi pembayaran dikirim?",
    a: "Setelah pemesanan dibuat dan bukti transfer diunggah, tim studio kami memverifikasi pembayaran dan menerbitkan Serial License Key resmi langsung di Customer Workspace (/portal) pada hari yang sama.",
  },
  {
    q: "Apakah tersedia pendampingan migrasi data awal dan panduan penggunaan?",
    a: "Tersedia. Setiap aktivasi lisensi dilengkapi panduan penggunaan praktis, template impor data massal (siswa, menu, atau ruangan), serta pendampingan teknis langsung dari tim ZEROCODE.",
  },
];
