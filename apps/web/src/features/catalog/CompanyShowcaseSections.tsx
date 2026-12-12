import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  MapPin,
  Music,
  Quote,
  Shield,
  Sparkles,
  Store,
  Users,
  ArrowUpRight,
  Zap,
} from "lucide-react";
import { Reveal, InteractiveTiltCard } from "./Reveal";

const USE_CASES = [
  {
    icon: Store,
    tag: "CAFE, KARAOKE & UMKM",
    title: "KASIRIN Adaptif Sesuai Jenis Usaha",
    problem: "Setiap jenis usaha punya alur kasir berbeda—kedai kopi butuh manajemen meja & resep, karaoke butuh timer durasi room, sedangkan UMKM ritel butuh kasir cepat & stok ringkas.",
    solution:
      "KASIRIN menyediakan preset khusus (KASIRIN Cafe, KASIRIN Karaoke, KASIRIN UMKM, hingga Custom) dalam satu mesin kasir offline-first yang ringan dan anti selisih.",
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

const TESTIMONIALS = [
  {
    quote:
      "Sejak pakai RAPORIN, rekap nilai dari guru mapel langsung menyatu otomatis ke wali kelas. Tidak ada lagi drama file Excel tercecer dan cetak rapor Kurikulum Merdeka jadi jauh lebih cepat.",
    author: "Filma Andriani",
    role: "Tim Kurikulum & Operator Akademik",
    org: "SMK PGRI Pasir Sakti • Lampung Timur",
    app: "RAPORIN",
    cardBg: "bg-amber-50",
    badgeBg: "bg-amber-300 text-slate-950",
    appBg: "bg-emerald-600 text-white",
  },
  {
    quote:
      "KASIRIN Cafe bikin alur kasir sampai dapur di kedai kami jauh lebih ngebut. Pas jam ramai atau sinyal internet lagi turun, transaksi tetap jalan mulus tanpa antre dan stok harian langsung beres.",
    author: "Mas Adam",
    role: "Owner & Operational Lead",
    org: "Mitra Kuliner & Kedai Kopi",
    app: "KASIRIN Cafe",
    cardBg: "bg-indigo-50",
    badgeBg: "bg-lime-300 text-slate-950",
    appBg: "bg-indigo-600 text-white",
  },
  {
    quote:
      "Durasi pemakaian ruangan dan pesanan F&B di tempat kami sekarang terkunci otomatis dalam satu billing presisi lewat KASIRIN Karaoke. Selisih kasir saat pergantian shift langsung hilang.",
    author: "Ketut",
    role: "Pengelola Operasional Venue",
    org: "Mitra Hospitality & Family KTV",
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
    org: "PT Tenggara Multimedia Gemilang (TMG NET)",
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
    org: "SMA Mitra Pendidikan",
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
    org: "Mitra UMKM Lampung Timur",
    app: "KASIRIN UMKM",
    cardBg: "bg-rose-50",
    badgeBg: "bg-amber-300 text-slate-950",
    appBg: "bg-rose-600 text-white",
  },
];

const FAQS = [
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

export function CompanyShowcaseSections({
  onExploreCatalog,
}: {
  onExploreCatalog: () => void;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-24">
      {/* SECTION 1: KASUS PENGGUNAAN NYATA */}
      <section id="kasus-penggunaan" className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 scroll-mt-24 space-y-10">
        <Reveal>
          <div className="max-w-3xl space-y-3">
            <span className="zc-badge-float inline-flex items-center gap-1.5 rounded-full border-2 border-slate-950 bg-lime-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-slate-950 shadow-[3px_3px_0px_#090d16]">
              <Zap className="h-3.5 w-3.5" /> SOLUSI NYATA DI LAPANGAN
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.08]">
              Dibangun untuk kerja lapangan yang sibuk,{" "}
              <span className="inline-block rounded-2xl bg-indigo-600 text-white px-3 py-0.5 rotate-1">
                bukan sekadar
              </span>{" "}
              pajangan layar.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Setiap fitur lahir dari riset langsung bersama guru, kepala sekolah, pemilik kedai kopi, dan pengelola venue di lapangan.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {USE_CASES.map((uc, idx) => {
            const Icon = uc.icon;
            return (
              <Reveal key={uc.title} delayMs={idx * 120}>
                <InteractiveTiltCard className="zc-neo-card h-full rounded-3xl bg-white overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className={`${uc.headerBg} p-5 flex items-center justify-between`}>
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-code text-[10px] font-black tracking-wider ${uc.pill}`}>
                        <Icon className="h-3.5 w-3.5" /> {uc.tag}
                      </span>
                      <span className="font-mono-code text-xs font-black opacity-85">0{idx + 1}</span>
                    </div>

                    <div className="p-6 space-y-4">
                      <h3 className="font-display text-xl font-black text-slate-950">{uc.title}</h3>

                      <div className="space-y-3 pt-2 border-t-2 border-dashed border-slate-200 text-xs sm:text-sm leading-relaxed">
                        <div className="rounded-2xl bg-rose-50/90 border border-rose-200 p-3.5">
                          <span className="font-mono-code text-[10px] font-black uppercase text-rose-600 block mb-1">
                            Masalah Klasik di Lapangan
                          </span>
                          <p className="text-slate-700">{uc.problem}</p>
                        </div>
                        <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3.5">
                          <span className="font-mono-code text-[10px] font-black uppercase text-emerald-700 block mb-1">
                            Cara ZEROCODE Membereskannya
                          </span>
                          <p className="text-slate-900 font-semibold">{uc.solution}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <button
                      onClick={onExploreCatalog}
                      className="zc-neo-btn zc-shimmer-btn w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white py-3 text-xs font-black uppercase tracking-wide cursor-pointer"
                    >
                      Cek Modul &amp; Harga Terkait <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </InteractiveTiltCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: TENTANG STUDIO & BASECAMP PASIR SAKTI, LAMPUNG TIMUR */}
      <section id="tentang-perusahaan" className="relative overflow-hidden border-y-2 border-slate-950 bg-[#07080F] text-white py-20 scroll-mt-20">
        <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-80" />
        <div aria-hidden="true" className="animate-aurora pointer-events-none absolute -top-20 right-10 h-80 w-80 rounded-full bg-indigo-600/30 blur-[110px]" />
        <div aria-hidden="true" className="animate-aurora pointer-events-none absolute bottom-0 left-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-[110px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-400/15 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-cyan-300">
                <Building2 className="h-3.5 w-3.5" /> ZEROCODE SOFTWARE STUDIO
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/40 bg-lime-300/15 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-wider text-lime-300">
                <MapPin className="h-3.5 w-3.5" /> Pasir Sakti, Lampung Timur, Lampung
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
              Karya rekayasa lokal dengan{" "}
              <span className="zc-gradient-text">performa kelas atas</span> untuk Indonesia.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Berbasis di <span className="font-bold text-white">Pasir Sakti, Kabupaten Lampung Timur, Provinsi Lampung</span>, ZEROCODE merancang ekosistem POS adaptif (KASIRIN), manajemen kantor modern (KANTORIN), serta sistem akademik sekolah (RAPORIN & SKOLA) yang ringan, anti-lemot, dan mudah dipahami siapa saja.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Kami percaya software yang hebat tidak harus rumit atau mahal berbelit-belit—cukup buka, pakai, dan rasakan pekerjaan harian selesai jauh lebih cepat.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Zero Bloatware & UI Super Responsif",
                "Arsitektur Offline-First Tahan Banting",
                "Harga Jelas Tanpa Biaya Tersembunyi",
                "Basecamp Aktif di Pasir Sakti, Lampung Timur",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-100">
                  <CheckCircle2 className="h-4 w-4 text-lime-300 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delayMs={120} className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 border-2 border-white/20 p-6 space-y-2">
                <span className="font-mono-code text-xs font-black text-lime-300">01 // KECEPATAN</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">&lt; 50ms</p>
                <p className="text-xs text-indigo-100 leading-relaxed">
                  Respons mesin backend Rust super cepat untuk validasi lisensi &amp; transaksi harian.
                </p>
              </InteractiveTiltCard>

              <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-700 border-2 border-white/20 p-6 space-y-2">
                <span className="font-mono-code text-xs font-black text-slate-950 bg-lime-300 px-2 py-0.5 rounded-md inline-block">02 // KETANGGUHAN</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">99.9%</p>
                <p className="text-xs text-emerald-50 leading-relaxed">
                  Tetap beroperasi penuh dengan penyimpanan lokal otomatis saat internet terputus.
                </p>
              </InteractiveTiltCard>

              <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-700 border-2 border-white/20 p-6 space-y-2">
                <span className="font-mono-code text-xs font-black text-amber-200">03 // FLEKSIBILITAS</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">3 Opsi</p>
                <p className="text-xs text-cyan-50 leading-relaxed">
                  Bebas pilih paket Bulanan, Tahunan, atau Jual Putus permanen sesuai kebutuhan.
                </p>
              </InteractiveTiltCard>

              <InteractiveTiltCard className="rounded-3xl bg-lime-300 text-slate-950 border-2 border-white p-6 space-y-2">
                <span className="font-mono-code text-xs font-black text-indigo-700">04 // BASECAMP</span>
                <p className="font-display text-2xl sm:text-3xl font-black leading-tight">Pasir Sakti</p>
                <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                  Lampung Timur, Lampung — dukungan teknis langsung dari tim developer pembuatnya.
                </p>
              </InteractiveTiltCard>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3: TESTIMONI PENGGUNA */}
      <section id="testimoni" className="scroll-mt-24 space-y-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 space-y-10">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-3">
                <span className="zc-badge-float inline-flex items-center gap-1.5 rounded-full border-2 border-slate-950 bg-cyan-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-slate-950 shadow-[3px_3px_0px_#090d16]">
                  <Users className="h-3.5 w-3.5" /> KATA MEREKA YANG SUDAH PAKAI
                </span>
                <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
                  Cerita nyata dari sekolah, bisnis, &amp; perusahaan mitra ZEROCODE.
                </h2>
              </div>
              <span className="font-mono-code text-xs font-bold text-slate-500">
                Arahkan kursor ke kartu untuk efek 3D &amp; jeda aliran
              </span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {TESTIMONIALS.map((t, idx) => (
              <Reveal key={`${t.author}-${t.org}`} delayMs={idx * 90}>
                <InteractiveTiltCard className={`zc-neo-card h-full rounded-3xl ${t.cardBg} p-7 flex flex-col justify-between space-y-6`}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`h-10 w-10 rounded-2xl border-2 border-slate-950 ${t.badgeBg} flex items-center justify-center`}>
                        <Quote className="h-4 w-4" />
                      </div>
                      <span className={`rounded-full border border-slate-950 px-3 py-1 font-mono-code text-[10px] font-black uppercase tracking-wider ${t.appBg}`}>
                        {t.app}
                      </span>
                    </div>
                    <blockquote className="text-sm font-medium text-slate-800 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="border-t-2 border-slate-950/15 pt-4">
                    <p className="font-display font-black text-base text-slate-950">{t.author}</p>
                    <p className="text-xs font-semibold text-slate-600">{t.role}</p>
                    <span className={`mt-2 inline-block rounded-full border border-slate-950 px-2.5 py-0.5 font-mono-code text-[10px] font-black ${t.badgeBg}`}>
                      {t.org}
                    </span>
                  </figcaption>
                </InteractiveTiltCard>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Kinetic Testimonial Ticker Ribbon (terus mengalir & berhenti saat disentuh) */}
        <div className="zc-marquee-wrap border-y-2 border-slate-950 bg-slate-950 py-4 overflow-hidden select-none">
          <div className="zc-marquee-track-left gap-4">
            {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
              <div
                key={`tick-${i}`}
                className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs text-white"
              >
                <span className={`rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-black ${t.badgeBg}`}>
                  {t.app}
                </span>
                <span className="font-bold text-lime-300">{t.author}</span>
                <span className="text-slate-300">({t.org})</span>
                <span className="text-cyan-300 font-mono-code text-[11px]">★ Verified Partner</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 sm:px-8 scroll-mt-24 space-y-8">
        <Reveal>
          <div className="text-center space-y-2">
            <span className="inline-block rounded-full border-2 border-slate-950 bg-amber-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-slate-950">
              // TANYA JAWAB &amp; LISENSI
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-slate-950">
              Pertanyaan yang paling sering ditanyakan
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="space-y-3.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`zc-neo-card rounded-2xl overflow-hidden transition-colors ${
                    isOpen ? "bg-indigo-50" : "bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display font-black text-sm sm:text-base text-slate-950">{item.q}</span>
                    <span className={`h-8 w-8 rounded-full border-2 border-slate-950 flex items-center justify-center shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180 bg-lime-300" : "bg-white"}`}>
                      <ChevronDown className="h-4 w-4 text-slate-950" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t-2 border-dashed border-slate-950/15 pt-3">
                        {item.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* SECTION 5: FINAL VIVID CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <Reveal>
          <InteractiveTiltCard className="zc-neo-card relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-amber-500 text-white p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative z-10 space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 text-lime-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest">
                <Sparkles className="h-3.5 w-3.5" /> SAATNYA UPGRADE SISTEM KERJA ANDA
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Pilih aplikasinya hari ini, aktifkan lisensinya dalam hitungan menit.
              </h2>
              <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                Klaim promo perdana dengan kode{" "}
                <span className="rounded bg-slate-950 px-2 py-0.5 font-mono-code font-bold text-lime-300">ZEROCODE10</span> atau{" "}
                <span className="rounded bg-slate-950 px-2 py-0.5 font-mono-code font-bold text-cyan-300">SEKOLAH2026</span> saat checkout!
              </p>
            </div>
            <button
              onClick={onExploreCatalog}
              className="zc-neo-btn zc-shimmer-btn relative z-10 shrink-0 inline-flex items-center gap-2 rounded-full bg-lime-300 hover:bg-cyan-300 text-slate-950 px-8 py-4 text-sm font-black uppercase tracking-wide cursor-pointer"
            >
              Pilih Paket &amp; Mulai Sekarang <ArrowUpRight className="h-5 w-5" />
            </button>
          </InteractiveTiltCard>
        </Reveal>
      </section>

      {/* SECTION 6: INTERACTIVE GIANT KINETIC WORDMARK FOOTER */}
      <footer className="border-t-2 border-slate-950 bg-white pt-16 pb-12 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 space-y-12">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 text-xs">
            <div className="col-span-2 md:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="font-mono-code text-2xl font-black leading-none text-indigo-600 select-none">
                  ;
                </span>
                <span className="font-display text-lg font-black tracking-tight text-slate-950 border-l-2 border-slate-950 pl-2">
                  ZEROCODE
                </span>
              </div>
              <p className="text-slate-600 max-w-xs leading-relaxed">
                Studio rekayasa perangkat lunak POS adaptif, manajemen kantor, dan akademik sekolah berarsitektur cepat, berwarna, dan offline-first.
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MapPin className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                Basecamp: Pasir Sakti, Kab. Lampung Timur, Lampung
              </p>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-[11px] font-mono-code font-bold text-emerald-800">
                  <Shield className="h-3.5 w-3.5 text-emerald-600" /> Verified Commercial Software Licensing
                </span>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2.5">
              <p className="font-black text-slate-950 uppercase tracking-wider">Produk</p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li><a href="#katalog-produk" className="hover:text-indigo-600">KASIRIN (Cafe, Karaoke &amp; UMKM)</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">KANTORIN (Manajemen Kantor)</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">RAPORIN (E-Rapor Sekolah)</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">SKOLA (Manajemen Sekolah)</a></li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-3 space-y-2.5">
              <p className="font-black text-slate-950 uppercase tracking-wider">Eksplorasi</p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li><a href="#kasus-penggunaan" className="hover:text-indigo-600">Solusi Lapangan</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">Harga &amp; Skema Lisensi</a></li>
                <li><a href="#tentang-perusahaan" className="hover:text-indigo-600">Basecamp &amp; Studio</a></li>
                <li><a href="#testimoni" className="hover:text-indigo-600">Testimoni Pengguna</a></li>
                <li><a href="#faq" className="hover:text-indigo-600">Tanya Jawab (FAQ)</a></li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-2 space-y-2.5">
              <p className="font-black text-slate-950 uppercase tracking-wider">Layanan Klien</p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li><a href="/portal" className="hover:text-indigo-600 font-extrabold text-indigo-600">Portal Pelanggan &amp; Lisensi</a></li>
                <li><span>billing@zerocode.id</span></li>
                <li><span>support@zerocode.id</span></li>
              </ul>
            </div>
          </div>

          {/* Interactive Per-Letter Kinetic Giant ZEROCODE Wordmark */}
          <Reveal>
            <div className="py-4 select-none text-center" aria-label="ZEROCODE">
              <div className="inline-flex items-center justify-center flex-nowrap">
                {WORDMARK_CHARS.map((ch, idx) => (
                  <span
                    key={`${ch}-${idx}`}
                    style={{ animationDelay: `${idx * 160}ms` }}
                    className="zc-giant-letter font-display font-black tracking-tighter text-[13vw] sm:text-[11vw] lg:text-[128px] leading-[0.95]"
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="border-t-2 border-slate-950/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-medium text-slate-500">
            <p>© 2026 ZEROCODE Software Studio — Pasir Sakti, Lampung Timur, Lampung.</p>
            <div className="flex items-center gap-5">
              <a href="#tentang-perusahaan" className="hover:text-slate-950">Tentang Studio</a>
              <a href="#katalog-produk" className="hover:text-slate-950">Katalog Produk</a>
              <a href="/portal" className="hover:text-slate-950">Cek Status Lisensi</a>
              <a
                href="/studio"
                title="Akses Internal Studio (Shortcut: Alt + S)"
                className="font-mono-code text-[10px] text-slate-400 hover:text-indigo-600 transition-colors"
              >
                &gt;_ Studio
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
