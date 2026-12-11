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
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  {
    icon: Store,
    tag: "CULINARY & RETAIL",
    title: "Kedai Kopi, Resto & Jaringan Kafe",
    problem: "Antrean kasir melambat saat jam sibuk, stok bahan baku bocor, dan laporan omzet harian baru selesai tengah malam.",
    solution:
      "Paparu POS mempercepat transaksi meja hingga dapur dengan kontrol resep otomatis dan ringkasan laba rugi real-time dari satu dasbor.",
    accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
  },
  {
    icon: Music,
    tag: "HOSPITALITY & ENTERTAINMENT",
    title: "Karaoke Keluarga, Lounge & KTV",
    problem: "Perhitungan durasi room, paket happy hour, dan pesanan F&B ke ruangan sering memicu selisih kasir.",
    solution:
      "Tirta POS mengunci timer ruangan secara otomatis, menggabungkan tagihan F&B dalam satu struk transparan, dan mencegah kebocoran transaksi.",
    accent: "text-cyan-700 bg-cyan-50 border-cyan-200",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Sebelum menggunakan Raporin, wali kelas kami butuh waktu hampir seminggu hanya untuk menyatukan nilai dari puluhan guru. Sekarang semua rekap selesai otomatis dan guru senior pun mudah menggunakannya.",
    author: "Drs. H. Sutrisno, M.Pd.",
    role: "Wakil Kepala Sekolah Bidang Kurikulum",
    org: "SMK PGRI Pasir Sakti",
  },
  {
    quote:
      "Paparu POS sangat ringan dipakai di tablet kasir kami. Bahkan saat Wi-Fi kedai sempat gangguan di malam minggu, transaksi tetap jalan lancar dan laporan HPP bahan baku jauh lebih rapi.",
    author: "Raka Pratama",
    role: "Founder & Operational Lead",
    org: "Kopi Pajar & Roastery",
  },
  {
    quote:
      "Billing durasi room dan pesanan F&B di Tirta POS menutup celah selisih kasir yang dulu sering terjadi saat pergantian shift malam. Tim kasir baru bisa langsung paham dalam 15 menit.",
    author: "Dewi Anggraini",
    role: "General Manager",
    org: "Tirta Lounge & Family KTV",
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

export function CompanyShowcaseSections({
  onExploreCatalog,
}: {
  onExploreCatalog: () => void;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-24">
      {/* SECTION 1: KASUS PENGGUNAAN */}
      <section id="kasus-penggunaan" className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 scroll-mt-24 space-y-10">
        <Reveal>
          <div className="max-w-2xl space-y-3">
            <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-indigo-600">
              // KASUS PENGGUNAAN NYATA
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              Dirancang untuk alur kerja lapangan, bukan sekadar tampilan cantik.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Setiap produk lahir dari observasi langsung terhadap hambatan operasional sekolah dan pelaku usaha di Indonesia.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {USE_CASES.map((uc, idx) => {
            const Icon = uc.icon;
            return (
              <Reveal key={uc.title} delayMs={idx * 150}>
                <div className="zc-card-lift h-full rounded-3xl border border-slate-200/90 bg-white p-7 flex flex-col justify-between space-y-6 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/60">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-code text-[10px] font-bold tracking-wider ${uc.accent}`}>
                        <Icon className="h-3.5 w-3.5" /> {uc.tag}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-extrabold text-slate-950">{uc.title}</h3>

                    <div className="space-y-3 pt-2 border-t border-slate-100 text-xs sm:text-sm leading-relaxed">
                      <div>
                        <span className="font-mono-code text-[10px] font-bold uppercase text-slate-400 block mb-1">
                          Tantangan di Lapangan
                        </span>
                        <p className="text-slate-600">{uc.problem}</p>
                      </div>
                      <div>
                        <span className="font-mono-code text-[10px] font-bold uppercase text-indigo-600 block mb-1">
                          Solusi ZEROCODE
                        </span>
                        <p className="text-slate-800 font-medium">{uc.solution}</p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onExploreCatalog}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 hover:text-indigo-600 transition-colors pt-2 cursor-pointer"
                  >
                    Lihat produk terkait di katalog <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: TENTANG PERUSAHAAN */}
      <section id="tentang-perusahaan" className="border-y border-slate-200/80 bg-slate-50/70 py-20 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase tracking-widest text-indigo-600">
              <Building2 className="h-3.5 w-3.5" /> TENTANG ZEROCODE SOFTWARE STUDIO
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-slate-950 leading-tight">
              Membangun perangkat lunak komersial yang ringkas, tangguh, dan berpihak pada pengguna.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              ZEROCODE adalah studio rekayasa perangkat lunak yang berfokus pada sistem informasi pendidikan (EdTech) dan otomasi bisnis ritel/hospitality (POS). Kami menolak pendekatan perangkat lunak yang rumit, lambat, dan penuh biaya tersembunyi.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Dengan fondasi sistem yang dirancang ringan dan presisi, setiap produk kami diuji langsung bersama pengguna nyata—mulai dari guru senior di ruang kelas hingga kasir di jam operasional tersibuk.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                "Zero Bloatware & Antarmuka Bersih",
                "Dukungan Mode Offline-First",
                "Lisensi Transparan Tanpa Biaya Tersembunyi",
                "Keamanan Data & Isolasi Multi-Tenant",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-xs font-semibold text-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delayMs={120} className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <Reveal delayMs={0}><div className="zc-card-lift h-full rounded-3xl bg-white border border-slate-200/90 p-6 space-y-2 shadow-2xs hover:shadow-md">
                <span className="font-mono-code text-xs font-bold text-indigo-600">01 // PERFORMANCE</span>
                <p className="font-display text-3xl sm:text-4xl font-black text-slate-950">&lt; 50ms</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Waktu respons mesin backend berkinerja tinggi untuk validasi lisensi &amp; transaksi harian.
                </p>
              </div></Reveal>

              <Reveal delayMs={130}><div className="zc-card-lift h-full rounded-3xl bg-white border border-slate-200/90 p-6 space-y-2 shadow-2xs hover:shadow-md">
                <span className="font-mono-code text-xs font-bold text-emerald-600">02 // RELIABILITY</span>
                <p className="font-display text-3xl sm:text-4xl font-black text-slate-950">99.9%</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Kesiapan operasional dengan penyimpanan lokal otomatis saat jaringan internet terputus.
                </p>
              </div></Reveal>

              <Reveal delayMs={260}><div className="zc-card-lift h-full rounded-3xl bg-white border border-slate-200/90 p-6 space-y-2 shadow-2xs hover:shadow-md">
                <span className="font-mono-code text-xs font-bold text-cyan-600">03 // FLEXIBILITY</span>
                <p className="font-display text-3xl sm:text-4xl font-black text-slate-950">3 Skema</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Kebebasan memilih paket Bulanan, Tahunan, atau Jual Putus permanen sesuai anggaran.
                </p>
              </div></Reveal>

              <Reveal delayMs={390}><div className="zc-card-lift h-full rounded-3xl bg-slate-950 text-white p-6 space-y-2 shadow-sm hover:shadow-lg">
                <span className="font-mono-code text-xs font-bold text-indigo-400">04 // DIRECT SLA</span>
                <p className="font-display text-3xl sm:text-4xl font-black">1-on-1</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Pendampingan langsung dari tim engineering &amp; product support untuk setiap institusi.
                </p>
              </div></Reveal>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3: TESTIMONI PENGGUNA */}
      <section id="testimoni" className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 scroll-mt-24 space-y-10">
        <Reveal>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase tracking-widest text-indigo-600">
              <Users className="h-3.5 w-3.5" /> DIPERCAYA OLEH PRAKTISI LAPANGAN
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              Cerita dari sekolah dan bisnis yang beralih ke ZEROCODE.
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, idx) => (
            <Reveal key={t.author} delayMs={idx * 150}>
              <figure className="zc-card-lift h-full rounded-3xl border border-slate-200/90 bg-white p-7 flex flex-col justify-between space-y-6 shadow-2xs hover:shadow-lg hover:shadow-slate-200/60">
                <div className="space-y-4">
                  <div className="h-9 w-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Quote className="h-4 w-4" />
                  </div>
                  <blockquote className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>

                <figcaption className="border-t border-slate-100 pt-4">
                  <p className="font-display font-extrabold text-sm text-slate-950">{t.author}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                  <p className="font-mono-code text-[11px] font-bold text-indigo-600 mt-0.5">{t.org}</p>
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
            <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-indigo-600">
              // TANYA JAWAB &amp; LISENSI
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-950">
              Hal yang sering ditanyakan sebelum memulai
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-3xl bg-white overflow-hidden">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display font-bold text-sm sm:text-base text-slate-950">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* SECTION 5: FINAL CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <Reveal>
          <div className="rounded-[2rem] bg-slate-950 text-white p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase tracking-widest text-indigo-400">
                <Sparkles className="h-3.5 w-3.5" /> SIAP MENINGKATKAN EFISIENSI OPERASIONAL?
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                Pilih modul perangkat lunak Anda dan aktifkan lisensi dalam hitungan menit.
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Gunakan kode promo <span className="font-mono-code font-bold text-white">ZEROCODE10</span> atau{" "}
                <span className="font-mono-code font-bold text-white">SEKOLAH2026</span> saat checkout untuk potongan harga perdana.
              </p>
            </div>
            <button
              onClick={onExploreCatalog}
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-white hover:bg-indigo-500 text-slate-950 hover:text-white px-7 py-4 text-sm font-extrabold transition-colors cursor-pointer"
            >
              Pilih Paket &amp; Beli Sekarang <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* SECTION 6: ANTIGRAVITY-STYLE GIANT WORDMARK FOOTER */}
      <footer className="border-t border-slate-200 bg-white pt-16 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 space-y-14">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 text-xs">
            <div className="col-span-2 md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 font-mono-code text-xs font-black text-white">
                  0<span className="text-indigo-400">;</span>
                </span>
                <span className="font-display text-lg font-black tracking-tight text-slate-950">
                  ZEROCODE<span className="font-mono-code text-indigo-600">;</span>
                </span>
              </div>
              <p className="text-slate-500 max-w-xs leading-relaxed">
                Ekosistem perangkat lunak kasir POS dan manajemen akademik sekolah berarsitektur cepat, bersih, dan offline-first.
              </p>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code text-slate-500">
                <Shield className="h-3.5 w-3.5 text-emerald-600" /> Verified Commercial Software Licensing
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2.5">
              <p className="font-bold text-slate-950">Produk</p>
              <ul className="space-y-2 text-slate-600">
                <li><a href="#katalog-produk" className="hover:text-slate-950">Paparu POS</a></li>
                <li><a href="#katalog-produk" className="hover:text-slate-950">Tirta POS</a></li>
                <li><a href="#katalog-produk" className="hover:text-slate-950">Raporin E-Rapor</a></li>
                <li><a href="#katalog-produk" className="hover:text-slate-950">Sakti SIMS</a></li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-3 space-y-2.5">
              <p className="font-bold text-slate-950">Eksplorasi</p>
              <ul className="space-y-2 text-slate-600">
                <li><a href="#kasus-penggunaan" className="hover:text-slate-950">Kasus Penggunaan</a></li>
                <li><a href="#katalog-produk" className="hover:text-slate-950">Harga &amp; Skema Lisensi</a></li>
                <li><a href="#tentang-perusahaan" className="hover:text-slate-950">Tentang Perusahaan</a></li>
                <li><a href="#testimoni" className="hover:text-slate-950">Testimoni Klien</a></li>
                <li><a href="#faq" className="hover:text-slate-950">Tanya Jawab (FAQ)</a></li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-2 space-y-2.5">
              <p className="font-bold text-slate-950">Layanan Klien</p>
              <ul className="space-y-2 text-slate-600">
                <li><a href="/portal" className="hover:text-slate-950 font-semibold text-indigo-600">Portal Pelanggan &amp; Lisensi</a></li>
                <li><span>billing@zerocode.id</span></li>
                <li><span>support@zerocode.id</span></li>
              </ul>
            </div>
          </div>

          <Reveal>
            <div className="pt-4 select-none overflow-hidden">
              <p className="font-display font-black tracking-tight text-slate-950 text-[13vw] sm:text-[11vw] lg:text-[124px] leading-[0.95] text-center">
                ZEROCODE<span className="font-mono-code text-indigo-600">;</span>
              </p>
            </div>
          </Reveal>

          <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <p>© 2026 ZEROCODE Software Studio. Hak Cipta Dilindungi Undang-Undang.</p>
            <div className="flex items-center gap-5">
              <a href="#tentang-perusahaan" className="hover:text-slate-900">Tentang Kami</a>
              <a href="#katalog-produk" className="hover:text-slate-900">Katalog Produk</a>
              <a href="/portal" className="hover:text-slate-900">Cek Status Lisensi</a>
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
