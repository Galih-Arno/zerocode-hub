import { useRef, type MouseEvent } from "react";
import { ArrowRight, Flame, MapPin, Play, ShieldCheck, Sparkles, WifiOff, Zap } from "lucide-react";

const MARQUEE_ROW_1 = [
  "OFFLINE-FIRST ENGINE • ANTI PANIK SAAT WI-FI MATI",
  "KASIRIN KAFE & RESTO • MEJA, DAPUR & STOK RESEP",
  "KASIRIN KARAOKE • TIMER ROOM & HAPPY HOUR OTOMATIS",
  "KASIRIN UMKM • MENYESUAIKAN ALUR USAHA ANDA",
  "KANTORIN • MANAJEMEN KANTOR, ARSIP & OPERASIONAL TIM",
  "RAPORIN • E-RAPOR KURIKULUM MERDEKA SEKOLAH",
  "SKOLA • DATA INDUK & ADMINISTRASI SEKOLAH TERPADU",
];

const MARQUEE_ROW_2 = [
  "ZERO BLOATWARE • RINGAN DI SEMUA PERANGKAT",
  "PILIH BULANAN, TAHUNAN, ATAU JUAL PUTUS",
  "AUTO CLOUD SYNC BEGITU INTERNET NYALA",
  "KEAMANAN LISENSI KRIPTOGRAFIS RESMI",
  "SUPPORT LANGSUNG DARI TIM ENGINEER STUDIO",
];

export function HeroSection({
  productCount,
  onExploreCatalog,
  onScrollToSection,
}: {
  productCount: number;
  onExploreCatalog: () => void;
  onScrollToSection?: (id: string) => void;
}) {
  const heroRef = useRef<HTMLElement | null>(null);

  const handleHeroMouse = (e: MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--hx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--hy", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleHeroMouse}
      className="relative overflow-hidden bg-[#07080F] text-white border-b-2 border-slate-950"
    >
      {/* Interactive Cursor Aurora Follow */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(520px circle at var(--hx, 50%) var(--hy, 35%), rgba(99, 102, 241, 0.26), rgba(34, 211, 238, 0.12) 45%, transparent 72%)",
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-90" />
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute -top-24 -left-20 h-[380px] w-[380px] rounded-full bg-indigo-600/35 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute top-16 -right-24 h-[360px] w-[360px] rounded-full bg-cyan-400/25 blur-[110px]"
        style={{ animationDelay: "3s" }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 text-center space-y-8">
        {/* Top Playful Sticker Pills + Basecamp Badge */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span
            style={{ animationDelay: "40ms" }}
            className="zc-pop-in inline-flex items-center gap-2 rounded-full border border-lime-300/45 bg-lime-300/15 px-4 py-1.5 font-mono-code text-[11px] font-bold tracking-wider uppercase text-lime-300 backdrop-blur-md"
          >
            <Flame className="h-3.5 w-3.5 text-lime-300" /> ZEROCODE STUDIO • {productCount} APLIKASI SIAP PAKAI
          </span>
          <span
            style={{ animationDelay: "120ms" }}
            className="zc-pop-in animate-sticker inline-flex items-center gap-1.5 rounded-full border border-cyan-300/40 bg-cyan-400/15 px-3.5 py-1.5 font-mono-code text-[10px] font-bold uppercase text-cyan-200 backdrop-blur-md"
          >
            <MapPin className="h-3 w-3 text-cyan-300" /> BASECAMP: PASIR SAKTI, LAMPUNG TIMUR
          </span>
        </div>

        {/* Expressive Kinetic Headline */}
        <h1 className="mx-auto max-w-5xl font-display text-4xl sm:text-6xl lg:text-[72px] font-black tracking-tight leading-[1.03]">
          <span style={{ animationDelay: "110ms" }} className="zc-word mr-3">
            Software
          </span>
          <span style={{ animationDelay: "180ms" }} className="zc-word mr-3">
            bisnis
          </span>
          <span style={{ animationDelay: "250ms" }} className="zc-word mr-3">
            &amp;
          </span>
          <span style={{ animationDelay: "320ms" }} className="zc-word zc-gradient-text mr-3">
            sekolah
          </span>
          <br className="hidden sm:block" />
          <span style={{ animationDelay: "390ms" }} className="zc-word mr-3">
            yang
          </span>
          <span style={{ animationDelay: "460ms" }} className="zc-word mr-3">
            kerja
          </span>
          <span
            style={{ animationDelay: "530ms" }}
            className="zc-word inline-block rounded-2xl bg-lime-300 text-slate-950 px-3.5 py-0.5 -rotate-1 shadow-lg shadow-lime-300/25"
          >
            sat-set.
          </span>
        </h1>

        {/* Punchy Gen-Z / Modern Commercial Subheadline */}
        <p
          style={{ animationDelay: "620ms" }}
          className="zc-pop-in mx-auto max-w-2xl text-sm sm:text-lg text-slate-300 leading-relaxed"
        >
          Tinggalkan cara lama yang bikin lembur. Dari kasir kafe hingga rekap rapor sekolah, semua jalan{" "}
          <span className="font-bold text-cyan-300 underline decoration-cyan-400/70 underline-offset-4">
            offline-first
          </span>{" "}
          super ringan—tetap ngebut walau sinyal hilang, lisensi resmi aktif dalam hitungan menit.
        </p>

        {/* Dual Vivid Shimmer CTA */}
        <div
          style={{ animationDelay: "740ms" }}
          className="zc-pop-in flex flex-wrap items-center justify-center gap-3.5 pt-1"
        >
          <button
            onClick={onExploreCatalog}
            className="zc-shimmer-btn group inline-flex items-center gap-2.5 rounded-full bg-lime-300 hover:bg-cyan-300 text-slate-950 px-7 py-4 text-sm font-black shadow-xl shadow-lime-300/20 transition-all cursor-pointer active:scale-95"
          >
            Pilih Produk &amp; Cek Harga
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
          </button>
          <button
            onClick={() => onScrollToSection?.("tentang-perusahaan")}
            className="zc-shimmer-btn inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-md px-7 py-4 text-sm font-bold text-white transition-all cursor-pointer active:scale-95"
          >
            <Play className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" /> Kenali Studio Kami
          </button>
        </div>

        {/* 3 Colorful Bento Highlights */}
        <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
          {[
            {
              icon: WifiOff,
              accent: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
              badge: "bg-cyan-400 text-slate-950",
              title: "Sinyal Putus? Tetap Gas!",
              desc: "Kasir & input nilai tetap jalan normal tanpa internet, otomatis sinkron saat online.",
              delay: "860ms",
            },
            {
              icon: Zap,
              accent: "border-lime-300/40 bg-lime-300/10 text-lime-300",
              badge: "bg-lime-300 text-slate-950",
              title: "Lisensi Fleksibel Tanpa Jebakan",
              desc: "Bebas pilih paket Bulanan, Tahunan, atau Jual Putus sekali bayar selamanya.",
              delay: "980ms",
            },
            {
              icon: ShieldCheck,
              accent: "border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-300",
              badge: "bg-fuchsia-400 text-slate-950",
              title: "Dikawal Langsung Tim Studio",
              desc: "Dibangun dari Pasir Sakti, Lampung Timur dengan pendampingan setup & update berkala.",
              delay: "1100ms",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{ animationDelay: item.delay }}
                className={`zc-pop-in rounded-3xl border ${item.accent} backdrop-blur-md p-5 flex items-start gap-3.5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl`}
              >
                <div className={`h-10 w-10 rounded-2xl ${item.badge} flex items-center justify-center shrink-0 shadow-md`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display font-extrabold text-sm text-white">{item.title}</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dual-Track Kinetic Marquee Ribbon */}
      <div className="zc-marquee-wrap relative z-10 border-t border-white/10 bg-white/[0.03] py-3.5 space-y-2.5 overflow-hidden select-none">
        <div className="zc-marquee-track-left gap-3">
          {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((item, i) => (
            <span
              key={`m1-${i}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1 font-mono-code text-[11px] font-bold tracking-wider text-lime-300"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" /> {item}
            </span>
          ))}
        </div>
        <div className="zc-marquee-track-right gap-3">
          {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((item, i) => (
            <span
              key={`m2-${i}`}
              className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-4 py-1 font-mono-code text-[11px] font-bold tracking-wider text-cyan-200"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400" /> {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
