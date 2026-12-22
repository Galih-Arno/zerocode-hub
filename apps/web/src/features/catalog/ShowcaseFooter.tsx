import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin, MessageCircle, Send, Shield, Sparkles } from "lucide-react";
import { Reveal, InteractiveTiltCard } from "./Reveal";
import { FALLBACK_ADMIN_TG, FALLBACK_ADMIN_WA, normalizeTelegram, normalizeWhatsApp } from "../../lib/demoConcierge";

export function ShowcaseFooter({ onExploreCatalog }: { onExploreCatalog: () => void }) {
  const [adminWa, setAdminWa] = useState(FALLBACK_ADMIN_WA);
  const [adminTg, setAdminTg] = useState(FALLBACK_ADMIN_TG);

  useEffect(() => {
    fetch("/api/v1/public/settings")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (j?.success && j.data) {
          if (j.data.admin_whatsapp) setAdminWa(j.data.admin_whatsapp);
          if (j.data.admin_telegram) setAdminTg(j.data.admin_telegram);
        }
      })
      .catch((err) => console.warn("[ShowcaseFooter] fetch fallback:", err));
  }, []);

  const waHref = `https://wa.me/${normalizeWhatsApp(adminWa)}?text=${encodeURIComponent("Halo Tim ZEROCODE, saya ingin berkonsultasi mengenai solusi perangkat lunak ZEROCODE.")}`;
  const tgHref = `https://t.me/${normalizeTelegram(adminTg)}`;

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <Reveal>
          <InteractiveTiltCard className="zc-neo-card relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-amber-500 text-white p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative z-10 space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 text-lime-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest">
                <Sparkles className="h-3.5 w-3.5" /> SIAP MENINGKATKAN EFISIENSI KERJA
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Pilih Aplikasinya Hari Ini, Aktifkan Lisensinya dalam Hitungan Menit.
              </h2>
              <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                Gunakan kode promo{" "}
                <span className="rounded bg-slate-950 px-2 py-0.5 font-mono-code font-bold text-lime-300">ZEROCODE10</span> atau{" "}
                <span className="rounded bg-slate-950 px-2 py-0.5 font-mono-code font-bold text-cyan-300">SEKOLAH2026</span> pada halaman pemesanan untuk mendapatkan potongan harga lisensi perdana.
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

      <footer className="border-t-2 border-slate-950 bg-white pt-14 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 space-y-10">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 text-xs">
            <div className="col-span-2 md:col-span-5 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="font-mono-code text-3xl font-black leading-none text-indigo-600 select-none">
                  ;
                </span>
                <div className="border-l border-slate-200 pl-2.5">
                  <span className="font-display font-black tracking-tight text-xl text-slate-950 block leading-none">
                    ZEROCODE
                  </span>
                  <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest text-slate-400 mt-1 block">
                    SOFTWARE STUDIO
                  </span>
                </div>
              </div>
              <p className="text-slate-600 max-w-sm leading-relaxed">
                Pengembang perangkat lunak kasir adaptif, manajemen administrasi kantor, dan sistem informasi akademik sekolah berarsitektur offline-first.
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                Pasir Sakti, Kab. Lampung Timur, Lampung
              </p>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono-code font-bold text-emerald-800">
                  <Shield className="h-3.5 w-3.5 text-emerald-600" /> Verified Commercial Software Licensing
                </span>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2.5">
              <p className="font-black text-slate-950 uppercase tracking-wider">Produk</p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li><a href="#katalog-produk" className="hover:text-indigo-600">KASIRIN (Kafe, Karaoke &amp; UMKM)</a></li>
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
                <li><a href="#tentang-perusahaan" className="hover:text-indigo-600">Tentang Studio</a></li>
                <li><a href="#testimoni" className="hover:text-indigo-600">Testimoni Mitra</a></li>
                <li><a href="#faq" className="hover:text-indigo-600">Tanya Jawab (FAQ)</a></li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-2 space-y-2.5">
              <p className="font-black text-slate-950 uppercase tracking-wider">Layanan Klien</p>
              <ul className="space-y-2 text-slate-600 font-medium">
                <li><a href="/portal" className="hover:text-indigo-600 font-extrabold text-indigo-600">Customer Workspace</a></li>
                <li>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-emerald-700 font-semibold">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> WhatsApp Admin
                  </a>
                </li>
                <li>
                  <a href={tgHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-sky-700 font-semibold">
                    <Send className="h-3.5 w-3.5 text-sky-600 shrink-0" /> Telegram Admin
                  </a>
                </li>
                <li><span>support@zerocode.id</span></li>
              </ul>
            </div>
          </div>

          <div aria-hidden="true" className="pt-4 pb-2 overflow-hidden select-none">
            <div className="flex items-center justify-center gap-1 sm:gap-2.5 font-display text-6xl sm:text-8xl lg:text-[136px] font-black tracking-tighter leading-none">
              {"ZEROCODE".split("").map((ch, idx) => (
                <span
                  key={`${ch}-${idx}`}
                  style={{ animationDelay: `${idx * 170}ms` }}
                  className="zc-giant-letter"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-medium text-slate-500">
            <p>© 2026 ZEROCODE Software Studio — Pasir Sakti, Lampung Timur, Lampung.</p>
            <div className="flex items-center gap-5">
              <a href="#tentang-perusahaan" className="hover:text-slate-950">Tentang Studio</a>
              <a href="#katalog-produk" className="hover:text-slate-950">Katalog Produk</a>
              <a href="/portal" className="hover:text-slate-950">Cek Status Lisensi</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
