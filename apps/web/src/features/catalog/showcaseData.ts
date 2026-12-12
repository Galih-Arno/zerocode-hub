import { Building2, GraduationCap, Store } from "lucide-react";

export const USE_CASES = [
  {
    icon: Store,
    tag: "CAFE, KARAOKE & UMKM",
    title: "KASIRIN Adaptif Sesuai Jenis Usaha",
    problem: "Setiap jenis usaha punya alur kasir berbeda—kedai kopi butuh manajemen meja & resep, karaoke butuh timer durasi room, sedangkan UMKM ritel butuh kasir cepat & stok ringkas.",
    solution:
      "KASIRIN menyediakan preset khusus (KASIRIN Kafe, KASIRIN Karaoke, KASIRIN UMKM, hingga Custom) dalam satu mesin kasir offline-first yang ringan dan anti selisih.",
    headerBg: "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white",
    pill: "bg-amber-300 text-slate-950 border-slate-950",
  },
  {
    icon: Building2,
    tag: "PERUSAHAAN & KANTOR MODERN",
    title: "KANTORIN untuk Administrasi & Tim",
    problem: "Surat masuk-keluar, disposisi pimpinan, jadwal kerja tim, dan laporan operasional harian sering tercecer di banyak grup chat dan folder terpisah.",
    solution:
      "KANTORIN menyatukan persuratan digital, pelacakan tugas tim, arsip dokumen, dan rekap operasional kantor dalam satu dasbor rapi yang mudah dipantau kapan saja.",
    headerBg: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white",
    pill: "bg-pink-300 text-slate-950 border-slate-950",
  },
  {
    icon: GraduationCap,
    tag: "PENDIDIKAN & VOKASI",
    title: "RAPORIN & SKOLA untuk Sekolah",
    problem: "Rekap nilai puluhan guru mapel dan data induk siswa sering tercecer di banyak file terpisah sehingga wali kelas & tata usaha kewalahan saat pembagian rapor.",
    solution:
      "Dengan RAPORIN & SKOLA, data induk siswa, rombel, dan input nilai guru langsung teragregasi otomatis siap cetak PDF standar Kurikulum Merdeka.",
    headerBg: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white",
    pill: "bg-lime-300 text-slate-950 border-slate-950",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Sejak pakai RAPORIN, rekap nilai dari guru mapel langsung menyatu otomatis ke wali kelas. Tidak ada lagi drama file Excel tercecer dan cetak rapor Kurikulum Merdeka jadi jauh lebih cepat.",
    author: "Filma Andriani",
    role: "Tim Kurikulum & Operator Akademik",
    org: "Sekolah",
    app: "RAPORIN",
    cardBg: "bg-amber-50",
    badgeBg: "bg-amber-300 text-slate-950",
    appBg: "bg-emerald-600 text-white",
  },
  {
    quote:
      "KASIRIN Kafe bikin alur kasir sampai dapur di kedai kami jauh lebih ngebut. Pas jam ramai atau sinyal internet lagi turun, transaksi tetap jalan mulus tanpa antre dan stok harian langsung beres.",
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
      "Durasi pemakaian ruangan dan pesanan F&B di tempat kami sekarang terkunci otomatis dalam satu billing presisi lewat KASIRIN Karaoke. Selisih kasir saat pergantian shift langsung hilang.",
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
      "KANTORIN membantu tim internal kami merapikan alur persuratan, pelaporan operasional, dan koordinasi harian perusahaan dalam satu sistem yang ringan tanpa ribet.",
    author: "CEO",
    role: "Chief Executive Officer",
    org: "Perusahaan Mitra",
    app: "KANTORIN",
    cardBg: "bg-fuchsia-50",
    badgeBg: "bg-fuchsia-300 text-slate-950",
    appBg: "bg-fuchsia-600 text-white",
  },
  {
    quote:
      "Administrasi data induk siswa, mutasi rombel, hingga rekap rapor di sekolah kami kini jauh lebih tertib dan transparan. Guru senior maupun muda sama-sama nyaman memakainya.",
    author: "Kepala Sekolah",
    role: "Pimpinan Satuan Pendidikan",
    org: "Sekolah",
    app: "SKOLA & RAPORIN",
    cardBg: "bg-emerald-50",
    badgeBg: "bg-lime-300 text-slate-950",
    appBg: "bg-teal-600 text-white",
  },
  {
    quote:
      "Sebagai pelaku UMKM ritel, kami terbantu karena tampilan KASIRIN UMKM bisa menyesuaikan kebutuhan toko kami tanpa tombol yang membingungkan. Support tim ZEROCODE juga sangat sigap.",
    author: "Nadia Putri",
    role: "Pemilik Usaha Ritel & UMKM",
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
    q: "Apakah aplikasi tetap jalan kalau internet di lokasi tiba-tiba mati?",
    a: "Bisa banget. Seluruh lini aplikasi ZEROCODE dibangun dengan arsitektur offline-first—kasir tetap bisa melayani pembeli dan guru tetap bisa mengisi nilai saat offline, lalu data otomatis sinkron saat internet menyala kembali.",
  },
  {
    q: "Berapa lama lisensi aktif setelah kami melakukan pembayaran?",
    a: "Begitu Anda checkout dan mengirim konfirmasi transfer, tim studio kami memverifikasi pembayaran dan menerbitkan Serial License Key resmi langsung di Portal Pelanggan (/portal) pada hari yang sama.",
  },
  {
    q: "Apakah ada bantuan migrasi data awal dan panduan untuk tim kami?",
    a: "Tentu! Setiap aktivasi lisensi dilengkapi panduan onboarding praktis, template impor data massal (siswa, menu, atau ruangan), serta pendampingan langsung dari tim ZEROCODE di Pasir Sakti, Lampung Timur.",
  },
];

const WORDMARK_CHARS = "ZEROCODE".split("");
