import { useEffect, useRef } from "react";
import { ArrowRight, Play, ShieldCheck, Sparkles, WifiOff, Zap } from "lucide-react";

const HEADLINE_WORDS = [
  "Perangkat",
  "lunak",
  "operasional",
  "yang",
  "bekerja",
  "cepat,",
  "tanpa",
  "kompromi.",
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
  const dotsRef = useRef<HTMLDivElement | null>(null);
  const orbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 950) {
          if (dotsRef.current) dotsRef.current.style.transform = `translate3d(0, ${y * 0.24}px, 0)`;
          if (orbRef.current) orbRef.current.style.transform = `translate3d(0, ${y * -0.16}px, 0)`;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-14 pb-20 sm:pt-24 sm:pb-28">
      <div
        ref={dotsRef}
        aria-hidden="true"
        className="ag-dot-canvas pointer-events-none absolute -inset-y-24 inset-x-0 opacity-85 will-change-transform"
      />
      <div
        ref={orbRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 h-[340px] w-[680px] rounded-full bg-gradient-to-tr from-indigo-100/75 via-cyan-50/60 to-emerald-100/50 blur-3xl will-change-transform"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8 text-center space-y-8">
        {/* 1. Eyebrow Pill */}
        <div
          style={{ animationDelay: "30ms" }}
          className="zc-pop-in inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-1.5 shadow-2xs backdrop-blur-xs"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          <span className="font-mono-code text-[11px] font-bold tracking-wider uppercase text-slate-700">
            ZEROCODE SOFTWARE STUDIO • {productCount} PRODUK KOMERSIAL SIAP PAKAI
          </span>
        </div>

        {/* 2. Word-by-Word Staggered Headline */}
        <h1 className="mx-auto max-w-4xl font-display text-4xl sm:text-6xl lg:text-[64px] font-black tracking-tight text-slate-950 leading-[1.08]">
          {HEADLINE_WORDS.map((word, idx) => (
            <span
              key={word + idx}
              style={{ animationDelay: `${110 + idx * 65}ms` }}
              className="zc-word mr-[0.26em] last:mr-0"
            >
              {word}
            </span>
          ))}
        </h1>

        {/* 3. Subheadline */}
        <p
          style={{ animationDelay: "660ms" }}
          className="zc-pop-in mx-auto max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed font-normal"
        >
          Kami merancang ekosistem aplikasi kasir POS dan manajemen akademik sekolah berarsitektur{" "}
          <span className="font-semibold text-slate-900">offline-first</span>—memangkas pekerjaan manual,
          menjaga akurasi data, dan siap digunakan tim Anda sejak hari pertama.
        </p>

        {/* 4. Dual Pill CTA */}
        <div
          style={{ animationDelay: "780ms" }}
          className="zc-pop-in flex flex-wrap items-center justify-center gap-3 pt-2"
        >
          <button
            onClick={onExploreCatalog}
            className="group inline-flex items-center gap-2.5 rounded-full bg-slate-950 hover:bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.98]"
          >
            Jelajahi Produk &amp; Harga{" "}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
          <button
            onClick={() => onScrollToSection?.("tentang-perusahaan")}
            className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-100 border border-slate-200 px-7 py-3.5 text-sm font-bold text-slate-900 transition-all cursor-pointer active:scale-[0.98]"
          >
            <Play className="h-3.5 w-3.5 fill-current" /> Kenali ZEROCODE
          </button>
        </div>

        {/* 5. Sequential Staggered Value Cards (muncul satu per satu) */}
        <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
          {[
            {
              icon: WifiOff,
              bg: "bg-indigo-50 text-indigo-600",
              title: "Tetap Jalan Tanpa Internet",
              desc: "Transaksi kasir & input nilai tetap berjalan lancar saat koneksi terputus.",
              delay: "900ms",
            },
            {
              icon: Zap,
              bg: "bg-emerald-50 text-emerald-600",
              title: "Aktivasi Lisensi Instan",
              desc: "Pilih paket bulanan, tahunan, atau jual putus dengan serial key resmi.",
              delay: "1060ms",
            },
            {
              icon: ShieldCheck,
              bg: "bg-amber-50 text-amber-600",
              title: "Dukungan & Pembaruan SLA",
              desc: "Pendampingan migrasi data awal serta pembaruan regulasi berkala.",
              delay: "1220ms",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{ animationDelay: item.delay }}
                className="zc-pop-in zc-card-lift rounded-2xl border border-slate-200/90 bg-white/95 p-4 flex items-start gap-3 shadow-2xs hover:shadow-md"
              >
                <div className={`h-9 w-9 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display font-bold text-xs text-slate-950">{item.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
