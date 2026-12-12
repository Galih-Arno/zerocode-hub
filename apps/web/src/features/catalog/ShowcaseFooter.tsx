import { ArrowUpRight, MapPin, Shield, Sparkles } from "lucide-react";
import { Reveal, InteractiveTiltCard } from "./Reveal";

const WORDMARK_CHARS = "ZEROCODE".split("");

export function ShowcaseFooter({ onExploreCatalog }: { onExploreCatalog: () => void }) {
  return (
    <>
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
    </>
  );
}
