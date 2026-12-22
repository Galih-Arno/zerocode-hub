import { useRef, type MouseEvent } from "react";
import { ArrowRight, Play, ShieldCheck, Sparkles, WifiOff, Zap } from "lucide-react";

interface HeroProps {
  productCount: number;
  onExploreCatalog: () => void;
  onScrollToSection?: (id: string) => void;
}

const MARQUEE_ROW_1 = [
  "KASIRIN CAFE & RESTO",
  "KASIRIN KARAOKE & LOUNGE",
  "KASIRIN UMKM RITEL",
  "KANTORIN ADMINISTRASI",
  "SKOLA + ADD-ON RAPORIN",
  "NETIN • KLINIKIN • SEWAIN (ROADMAP)",
];

const MARQUEE_ROW_2 = [
  "ARSITEKTUR OFFLINE-FIRST",
  "SERTIFIKAT LISENSI TERENKRIPSI",
  "LANGGANAN BULANAN • TAHUNAN",
  "PORTAL PELANGGAN TERPUSAT",
  "PERFORMA TINGGI & RINGAN",
  "DUKUNGAN TEKNIS LANGSUNG",
];

export function HeroSection({ productCount, onExploreCatalog, onScrollToSection }: HeroProps) {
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
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(560px circle at var(--hx, 50%) var(--hy, 35%), rgba(99, 102, 241, 0.32), rgba(34, 211, 238, 0.14) 45%, transparent 74%)",
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-90" />
      <div aria-hidden="true" className="animate-aurora pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-indigo-600/35 blur-[130px]" />
      <div aria-hidden="true" style={{ animationDelay: "2.5s" }} className="animate-aurora pointer-events-none absolute top-20 right-10 h-80 w-80 rounded-full bg-fuchsia-600/25 blur-[130px]" />
      <div aria-hidden="true" style={{ animationDelay: "5s" }} className="animate-aurora pointer-events-none absolute -bottom-24 left-10 h-80 w-80 rounded-full bg-cyan-500/25 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 text-center space-y-8">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span
            style={{ animationDelay: "40ms" }}
            className="zc-pop-in zc-badge-float inline-flex items-center gap-2 rounded-full border border-lime-300/45 bg-lime-300/15 px-4 py-1.5 font-mono-code text-[11px] font-bold tracking-wider uppercase text-lime-300 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-lime-300" /> ZEROCODE • EKOSISTEM PERANGKAT LUNAK BISNIS &amp; PENDIDIKAN ({productCount} APLIKASI)
          </span>
        </div>

        <h1 className="mx-auto max-w-5xl font-display text-4xl sm:text-6xl lg:text-[68px] font-black tracking-tight leading-[1.05]">
          <span style={{ animationDelay: "100ms" }} className="zc-word mr-3">Satu</span>
          <span style={{ animationDelay: "160ms" }} className="zc-word mr-3">Ekosistem</span>
          <span style={{ animationDelay: "220ms" }} className="zc-word zc-gradient-text mr-3">Software</span>
          <br className="hidden sm:block" />
          <span style={{ animationDelay: "280ms" }} className="zc-word mr-3">untuk</span>
          <span style={{ animationDelay: "340ms" }} className="zc-word mr-3">Bisnis</span>
          <span style={{ animationDelay: "400ms" }} className="zc-word mr-3">&amp;</span>
          <span style={{ animationDelay: "460ms" }} className="zc-word mr-3">Sekolah</span>
          <span
            style={{ animationDelay: "520ms" }}
            className="zc-word animate-sticker inline-block rounded-2xl bg-lime-300 text-slate-950 px-3.5 py-0.5 -rotate-1 shadow-lg shadow-lime-300/25"
          >
            Modern.
          </span>
        </h1>

        <p
          style={{ animationDelay: "600ms" }}
          className="zc-pop-in mx-auto max-w-2xl text-sm sm:text-lg text-slate-300 leading-relaxed"
        >
          Kelola transaksi kasir, administrasi perkantoran, hingga e-rapor sekolah dalam sistem berarsitektur{" "}
          <span className="font-bold text-cyan-300 underline decoration-cyan-400/70 underline-offset-4">
            offline-first
          </span>{" "}
          yang ringan dan stabil. Tetap beroperasi penuh meski koneksi internet terputus, dan tersinkronisasi otomatis saat kembali daring.
        </p>

        <div
          style={{ animationDelay: "700ms" }}
          className="zc-pop-in flex flex-wrap items-center justify-center gap-3.5 pt-1"
        >
          <button
            onClick={onExploreCatalog}
            className="zc-shimmer-btn zc-pulse-ring group inline-flex items-center gap-2.5 rounded-full bg-lime-300 hover:bg-cyan-300 text-slate-950 px-7 py-4 text-sm font-black shadow-xl shadow-lime-300/20 transition-all cursor-pointer active:scale-95"
          >
            Eksplorasi Produk &amp; Harga
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
          </button>
          <button
            onClick={() => onScrollToSection?.("tentang-perusahaan")}
            className="zc-shimmer-btn inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-md px-7 py-4 text-sm font-bold text-white transition-all cursor-pointer active:scale-95"
          >
            <Play className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" /> Tentang ZEROCODE
          </button>
        </div>

        <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
          {[
            {
              icon: WifiOff,
              accent: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
              badge: "bg-cyan-400 text-slate-950",
              title: "Arsitektur Offline-First",
              desc: "Operasional kasir dan pengisian nilai tetap berjalan lancar tanpa internet, lalu tersinkronisasi otomatis saat koneksi pulih.",
              delay: "820ms",
            },
            {
              icon: Zap,
              accent: "border-lime-300/40 bg-lime-300/10 text-lime-300",
              badge: "bg-lime-300 text-slate-950",
              title: "Skema Lisensi Fleksibel",
              desc: "Tersedia paket langganan Bulanan maupun Tahunan yang fleksibel sesuai skala operasional dan anggaran instansi Anda.",
              delay: "920ms",
            },
            {
              icon: ShieldCheck,
              accent: "border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-300",
              badge: "bg-fuchsia-400 text-slate-950",
              title: "Aktivasi Instan & Terpusat",
              desc: "Kelola serial lisensi, unduhan installer resmi, dan dokumen tagihan dalam satu ruang kerja pelanggan terintegrasi.",
              delay: "1020ms",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{ animationDelay: item.delay }}
                className={`zc-pop-in group rounded-3xl border ${item.accent} backdrop-blur-md p-5 flex items-start gap-3.5 transition-all duration-300 hover:-translate-y-2.5 hover:shadow-2xl`}
              >
                <div className={`zc-card-icon h-10 w-10 rounded-2xl ${item.badge} flex items-center justify-center shrink-0 shadow-md transition-transform duration-300 group-hover:scale-110`}>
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
