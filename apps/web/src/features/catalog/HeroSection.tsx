import { ArrowRight, Flame, Play, ShieldCheck, Sparkles, WifiOff, Zap } from "lucide-react";

const MARQUEE_ROW_1 = [
  "OFFLINE-FIRST ENGINE",
  "PAPARU POS RETAIL",
  "INSTANT SERIAL ACTIVATION",
  "RAPORIN KURIKULUM MERDEKA",
  "ZERO BLOATWARE",
  "TIRTA POS KTV & LOUNGE",
  "SAKTI SIMS TERPADU",
];

const MARQUEE_ROW_2 = [
  "SUB-50MS API",
  "JUAL PUTUS & LANGGANAN",
  "SINKRONISASI OTOMATIS",
  "MULTI-OUTLET READY",
  "HMAC-SHA256 LICENSE GUARD",
  "BUILT FOR SPEED",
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
  return (
    <section className="relative overflow-hidden bg-[#07080F] text-white border-b-2 border-slate-950">
      {/* Cyber Grid & Animated Aurora Orbs */}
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
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute bottom-12 left-1/3 h-[300px] w-[420px] rounded-full bg-fuchsia-500/20 blur-[120px]"
        style={{ animationDelay: "6s" }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 text-center space-y-8">
        {/* Top Playful Sticker Pill */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span
            style={{ animationDelay: "40ms" }}
            className="zc-pop-in inline-flex items-center gap-2 rounded-full border border-lime-300/40 bg-lime-300/15 px-4 py-1.5 font-mono-code text-[11px] font-bold tracking-wider uppercase text-lime-300 backdrop-blur-md"
          >
            <Flame className="h-3.5 w-3.5 text-lime-300" /> ZEROCODE STUDIO // {productCount} PRODUK AKTIF
          </span>
          <span
            style={{ animationDelay: "120ms" }}
            className="zc-pop-in animate-sticker hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-fuchsia-500 px-3 py-1 font-mono-code text-[10px] font-black uppercase text-white shadow-lg shadow-fuchsia-500/30"
          >
            <Sparkles className="h-3 w-3" /> NO LAG • NO DRAMA
          </span>
        </div>

        {/* Expressive Kinetic Headline */}
        <h1 className="mx-auto max-w-5xl font-display text-4xl sm:text-6xl lg:text-[72px] font-black tracking-tight leading-[1.03]">
          <span style={{ animationDelay: "120ms" }} className="zc-word mr-3">
            Software
          </span>
          <span style={{ animationDelay: "200ms" }} className="zc-word mr-3">
            operasional
          </span>
          <span style={{ animationDelay: "280ms" }} className="zc-word zc-gradient-text mr-3">
            ngebut,
          </span>
          <br className="hidden sm:block" />
          <span style={{ animationDelay: "360ms" }} className="zc-word mr-3">
            berwarna,
          </span>
          <span style={{ animationDelay: "440ms" }} className="zc-word mr-3">
            tanpa
          </span>
          <span
            style={{ animationDelay: "520ms" }}
            className="zc-word inline-block rounded-2xl bg-lime-300 text-slate-950 px-3.5 py-0.5 -rotate-1 shadow-lg shadow-lime-300/25"
          >
            ribet.
          </span>
        </h1>

        {/* Subheadline */}
        <p
          style={{ animationDelay: "620ms" }}
          className="zc-pop-in mx-auto max-w-2xl text-sm sm:text-lg text-slate-300 leading-relaxed"
        >
          Ekosistem kasir POS &amp; manajemen akademik sekolah generasi baru dengan arsitektur{" "}
          <span className="font-bold text-cyan-300 underline decoration-cyan-400/60 underline-offset-4">
            offline-first
          </span>
          . Tetap jalan ngebut meski Wi-Fi mati, lisensi aktif hitungan menit.
        </p>

        {/* Dual Vivid CTA */}
        <div
          style={{ animationDelay: "740ms" }}
          className="zc-pop-in flex flex-wrap items-center justify-center gap-3.5 pt-1"
        >
          <button
            onClick={onExploreCatalog}
            className="group inline-flex items-center gap-2.5 rounded-full bg-lime-300 hover:bg-cyan-300 text-slate-950 px-7 py-4 text-sm font-black shadow-xl shadow-lime-300/20 transition-all cursor-pointer active:scale-95"
          >
            Gas Eksplor Produk &amp; Harga
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
          </button>
          <button
            onClick={() => onScrollToSection?.("tentang-perusahaan")}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 backdrop-blur-md px-7 py-4 text-sm font-bold text-white transition-all cursor-pointer active:scale-95"
          >
            <Play className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" /> Kenali Vibe ZEROCODE
          </button>
        </div>

        {/* 3 Colorful Bento Highlights */}
        <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
          {[
            {
              icon: WifiOff,
              accent: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
              badge: "bg-cyan-400 text-slate-950",
              title: "Anti Mati Gaya Saat Offline",
              desc: "Kasir & input nilai tetap jalan lancar tanpa internet, sync otomatis saat online.",
              delay: "860ms",
            },
            {
              icon: Zap,
              accent: "border-lime-300/40 bg-lime-300/10 text-lime-300",
              badge: "bg-lime-300 text-slate-950",
              title: "Aktivasi Kilat & Fleksibel",
              desc: "Pilih paket Bulanan, Tahunan, atau Jual Putus dengan serial key resmi.",
              delay: "980ms",
            },
            {
              icon: ShieldCheck,
              accent: "border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-300",
              badge: "bg-fuchsia-400 text-slate-950",
              title: "Proteksi & Support SLA",
              desc: "Keamanan lisensi kriptografis + pendampingan langsung tim studio.",
              delay: "1100ms",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{ animationDelay: item.delay }}
                className={`zc-pop-in rounded-3xl border ${item.accent} backdrop-blur-md p-5 flex items-start gap-3.5 transition-transform duration-300 hover:-translate-y-1.5`}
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
