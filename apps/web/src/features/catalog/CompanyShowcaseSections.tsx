import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Music,
  Quote,
  Shield,
  Sparkles,
  Store,
  Users,
  ArrowUpRight,
  Zap,
} from "lucide-react";
import { Reveal } from "./Reveal";

const USE_CASES = [
  {
    icon: GraduationCap,
    tag: "PENDIDIKAN & VOKASI",
    title: "Sekolah Menengah & SMK Modern",
    problem: "Rekap nilai guru mapel sering tercecer di puluhan file Excel dan rawan salah salin saat cetak rapor.",
    solution:
      "Dengan Raporin dan Sakti SIMS, guru menginput sekali dari HP atau laptop—nilai otomatis teragregasi ke wali kelas lengkap dengan cetak PDF standar Kurikulum Merdeka.",
    headerBg: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white",
    pill: "bg-lime-300 text-slate-950 border-slate-950",
  },
  {
    icon: Store,
    tag: "CULINARY & RETAIL",
    title: "Kedai Kopi, Resto & Jaringan Kafe",
    problem: "Antrean kasir melambat saat jam sibuk, stok bahan baku bocor, dan laporan omzet harian baru selesai tengah malam.",
    solution:
      "Paparu POS mempercepat transaksi meja hingga dapur dengan kontrol resep otomatis dan ringkasan laba rugi real-time dari satu dasbor.",
    headerBg: "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white",
    pill: "bg-amber-300 text-slate-950 border-slate-950",
  },
  {
    icon: Music,
    tag: "HOSPITALITY & ENTERTAINMENT",
    title: "Karaoke Keluarga, Lounge & KTV",
    problem: "Perhitungan durasi room, paket happy hour, dan pesanan F&B ke ruangan sering memicu selisih kasir.",
    solution:
      "Tirta POS mengunci timer ruangan secara otomatis, menggabungkan tagihan F&B dalam satu struk transparan, dan mencegah kebocoran transaksi.",
    headerBg: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white",
    pill: "bg-pink-300 text-slate-950 border-slate-950",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Sebelum menggunakan Raporin, wali kelas kami butuh waktu hampir seminggu hanya untuk menyatukan nilai dari puluhan guru. Sekarang semua rekap selesai otomatis dan guru senior pun mudah menggunakannya.",
    author: "Drs. H. Sutrisno, M.Pd.",
    role: "Wakil Kepala Sekolah Bidang Kurikulum",
    org: "SMK PGRI Pasir Sakti",
    cardBg: "bg-amber-50",
    badgeBg: "bg-amber-300 text-slate-950",
  },
  {
    quote:
      "Paparu POS sangat ringan dipakai di tablet kasir kami. Bahkan saat Wi-Fi kedai sempat gangguan di malam minggu, transaksi tetap jalan lancar dan laporan HPP bahan baku jauh lebih rapi.",
    author: "Raka Pratama",
    role: "Founder & Operational Lead",
    org: "Kopi Pajar & Roastery",
    cardBg: "bg-indigo-50",
    badgeBg: "bg-lime-300 text-slate-950",
  },
  {
    quote:
      "Billing durasi room dan pesanan F&B di Tirta POS menutup celah selisih kasir yang dulu sering terjadi saat pergantian shift malam. Tim kasir baru bisa langsung paham dalam 15 menit.",
    author: "Dewi Anggraini",
    role: "General Manager",
    org: "Tirta Lounge & Family KTV",
    cardBg: "bg-cyan-50",
    badgeBg: "bg-cyan-300 text-slate-950",
  },
];

const FAQS = [
  {
    q: "Apa perbedaan skema Langganan Tahunan dan Jual Putus (Lisensi Permanen)?",
    a: "Pada skema Langganan (Bulanan/Tahunan), Anda mendapatkan akses cloud terkelola dan pembaruan fitur otomatis selama masa aktif. Pada skema Jual Putus, Anda membayar satu kali untuk hak pakai permanen dan dapat diinstal di server lokal instansi maupun cloud mandiri tanpa biaya berulang.",
  },
  {
    q: "Apakah aplikasi tetap bisa digunakan jika koneksi internet di lokasi tidak stabil?",
    a: "Ya. Seluruh lini produk ZEROCODE dirancang dengan arsitektur offline-first. Pengguna tetap dapat mencatat transaksi kasir atau mengisi nilai siswa saat offline, lalu data otomatis tersinkronisasi begitu internet kembali terhubung.",
  },
  {
    q: "Berapa lama proses aktivasi setelah kami melakukan pemesanan?",
    a: "Setelah Anda memilih paket di katalog dan mengirimkan konfirmasi pembayaran, tim Studio memverifikasi pesanan dan menerbitkan Serial License Key resmi langsung di Portal Pelanggan (/portal) pada hari yang sama.",
  },
  {
    q: "Apakah tersedia bantuan migrasi data awal dan pelatihan operator?",
    a: "Tersedia. Setiap pembelian lisensi tahunan maupun jual putus dilengkapi panduan onboarding, templat impor data master (siswa/menu/ruangan), serta dukungan teknis langsung melalui WhatsApp resmi ZEROCODE.",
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
              <Zap className="h-3.5 w-3.5" /> KASUS PENGGUNAAN NYATA
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.08]">
              Dirancang untuk alur kerja lapangan,{" "}
              <span className="inline-block rounded-2xl bg-indigo-600 text-white px-3 py-0.5 rotate-1">
                bukan sekadar
              </span>{" "}
              tampilan cantik.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Setiap produk lahir dari observasi langsung terhadap hambatan operasional sekolah dan pelaku usaha di Indonesia.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {USE_CASES.map((uc, idx) => {
            const Icon = uc.icon;
            return (
              <Reveal key={uc.title} delayMs={idx * 120}>
                <div className="zc-neo-card h-full rounded-3xl bg-white overflow-hidden flex flex-col justify-between">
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
                        <div className="rounded-2xl bg-rose-50/80 border border-rose-200 p-3.5">
                          <span className="font-mono-code text-[10px] font-black uppercase text-rose-600 block mb-1">
                            Tantangan di Lapangan
                          </span>
                          <p className="text-slate-700">{uc.problem}</p>
                        </div>
                        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3.5">
                          <span className="font-mono-code text-[10px] font-black uppercase text-emerald-700 block mb-1">
                            Solusi ZEROCODE
                          </span>
                          <p className="text-slate-900 font-semibold">{uc.solution}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <button
                      onClick={onExploreCatalog}
                      className="zc-neo-btn w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white py-3 text-xs font-black uppercase tracking-wide cursor-pointer"
                    >
                      Lihat produk terkait di katalog <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: TENTANG PERUSAHAAN (DARK CYBER BENTO) */}
      <section id="tentang-perusahaan" className="relative overflow-hidden border-y-2 border-slate-950 bg-[#07080F] text-white py-20 scroll-mt-20">
        <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-80" />
        <div aria-hidden="true" className="animate-aurora pointer-events-none absolute -top-20 right-10 h-80 w-80 rounded-full bg-indigo-600/30 blur-[110px]" />
        <div aria-hidden="true" className="animate-aurora pointer-events-none absolute bottom-0 left-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-[110px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-400/15 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-cyan-300">
              <Building2 className="h-3.5 w-3.5" /> TENTANG ZEROCODE SOFTWARE STUDIO
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
              Membangun perangkat lunak komersial yang{" "}
              <span className="zc-gradient-text">ringkas, tangguh,</span> dan berpihak pada pengguna.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              ZEROCODE adalah studio rekayasa perangkat lunak yang berfokus pada sistem informasi pendidikan (EdTech) dan otomasi bisnis ritel/hospitality (POS). Kami menolak pendekatan perangkat lunak yang rumit, lambat, dan penuh biaya tersembunyi.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Zero Bloatware & Antarmuka Bersih",
                "Dukungan Mode Offline-First",
                "Lisensi Transparan Tanpa Biaya Tersembunyi",
                "Keamanan Data & Isolasi Multi-Tenant",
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
              <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 border-2 border-white/20 p-6 space-y-2 transition-transform duration-300 hover:-translate-y-2">
                <span className="font-mono-code text-xs font-black text-lime-300">01 // PERFORMANCE</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">&lt; 50ms</p>
                <p className="text-xs text-indigo-100 leading-relaxed">
                  Waktu respons mesin backend berkinerja tinggi untuk validasi lisensi &amp; transaksi harian.
                </p>
              </div>

              <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-700 border-2 border-white/20 p-6 space-y-2 transition-transform duration-300 hover:-translate-y-2">
                <span className="font-mono-code text-xs font-black text-slate-950 bg-lime-300 px-2 py-0.5 rounded-md inline-block">02 // RELIABILITY</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">99.9%</p>
                <p className="text-xs text-emerald-50 leading-relaxed">
                  Kesiapan operasional dengan penyimpanan lokal otomatis saat jaringan internet terputus.
                </p>
              </div>

              <div className="rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-700 border-2 border-white/20 p-6 space-y-2 transition-transform duration-300 hover:-translate-y-2">
                <span className="font-mono-code text-xs font-black text-amber-200">03 // FLEXIBILITY</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">3 Skema</p>
                <p className="text-xs text-cyan-50 leading-relaxed">
                  Kebebasan memilih paket Bulanan, Tahunan, atau Jual Putus permanen sesuai anggaran.
                </p>
              </div>

              <div className="rounded-3xl bg-lime-300 text-slate-950 border-2 border-white p-6 space-y-2 transition-transform duration-300 hover:-translate-y-2">
                <span className="font-mono-code text-xs font-black text-indigo-700">04 // DIRECT SLA</span>
                <p className="font-display text-3xl sm:text-5xl font-black">1-on-1</p>
                <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                  Pendampingan langsung dari tim engineering &amp; product support untuk setiap institusi.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3: TESTIMONI PENGGUNA */}
      <section id="testimoni" className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 scroll-mt-24 space-y-10">
        <Reveal>
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-950 bg-cyan-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-slate-950 shadow-[3px_3px_0px_#090d16]">
              <Users className="h-3.5 w-3.5" /> DIPERCAYA OLEH PRAKTISI LAPANGAN
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Cerita dari sekolah dan bisnis yang beralih ke ZEROCODE.
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {TESTIMONIALS.map((t, idx) => (
            <Reveal key={t.author} delayMs={idx * 120}>
              <figure className={`zc-neo-card h-full rounded-3xl ${t.cardBg} p-7 flex flex-col justify-between space-y-6`}>
                <div className="space-y-4">
                  <div className={`h-10 w-10 rounded-2xl border-2 border-slate-950 ${t.badgeBg} flex items-center justify-center`}>
                    <Quote className="h-4 w-4" />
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
              </figure>
            </Reveal>
          ))}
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
              Hal yang sering ditanyakan sebelum memulai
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
          <div className="zc-neo-card relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-amber-500 text-white p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative z-10 space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 text-lime-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest">
                <Sparkles className="h-3.5 w-3.5" /> SIAP MENINGKATKAN EFISIENSI OPERASIONAL?
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Pilih modul perangkat lunak Anda &amp; aktifkan lisensi hitungan menit.
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                Gunakan kode promo <span className="rounded bg-slate-950 px-2 py-0.5 font-mono-code font-bold text-lime-300">ZEROCODE10</span> atau{" "}
                <span className="rounded bg-slate-950 px-2 py-0.5 font-mono-code font-bold text-cyan-300">SEKOLAH2026</span> saat checkout!
              </p>
            </div>
            <button
              onClick={onExploreCatalog}
              className="zc-neo-btn relative z-10 shrink-0 inline-flex items-center gap-2 rounded-full bg-lime-300 hover:bg-cyan-300 text-slate-950 px-8 py-4 text-sm font-black uppercase tracking-wide cursor-pointer"
            >
              Pilih Paket &amp; Beli Sekarang <ArrowUpRight className="h-5 w-5" />
            </button>
          </div>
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
                Ekosistem perangkat lunak kasir POS dan manajemen akademik sekolah berarsitektur cepat, berwarna, dan offline-first.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-[11px] font-mono-code font-bold text-emerald-800">
                <Shield className="h-3.5 w-3.5 text-emerald-600" /> Verified Commercial Software Licensing
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2.5">
              <p className="font-black text-slate-950 uppercase tracking-wider">Produk</p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li><a href="#katalog-produk" className="hover:text-indigo-600">Paparu POS</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">Tirta POS</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">Raporin E-Rapor</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">Sakti SIMS</a></li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-3 space-y-2.5">
              <p className="font-black text-slate-950 uppercase tracking-wider">Eksplorasi</p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li><a href="#kasus-penggunaan" className="hover:text-indigo-600">Kasus Penggunaan</a></li>
                <li><a href="#katalog-produk" className="hover:text-indigo-600">Harga &amp; Skema Lisensi</a></li>
                <li><a href="#tentang-perusahaan" className="hover:text-indigo-600">Tentang Perusahaan</a></li>
                <li><a href="#testimoni" className="hover:text-indigo-600">Testimoni Klien</a></li>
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
          <div className="py-4 select-none text-center" aria-label="ZEROCODE">
            <div className="inline-flex items-center justify-center flex-nowrap">
              {WORDMARK_CHARS.map((ch, idx) => (
                <span
                  key={`${ch}-${idx}`}
                  style={{ animationDelay: `${idx * 180}ms` }}
                  className="zc-giant-letter font-display font-black tracking-tighter text-[13vw] sm:text-[11vw] lg:text-[128px] leading-[0.95]"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t-2 border-slate-950/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-medium text-slate-500">
            <p>© 2026 ZEROCODE Software Studio. Hak Cipta Dilindungi Undang-Undang.</p>
            <div className="flex items-center gap-5">
              <a href="#tentang-perusahaan" className="hover:text-slate-950">Tentang Kami</a>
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
