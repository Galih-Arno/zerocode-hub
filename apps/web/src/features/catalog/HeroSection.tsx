import { useEffect, useState } from "react";
import { ArrowDownRight, Sparkles, ShieldCheck, WifiOff, CheckCircle2, Activity } from "lucide-react";

const LIVE_EVENTS = [
  { key: "ZC-PAPARU-2026-8F2A", client: "Kopi Senja Roastery", latency: "3.2ms", status: "VERIFIED" },
  { key: "ZC-RAPORIN-2026-41C9", client: "SMK PGRI Pasir Sakti", latency: "2.8ms", status: "VERIFIED" },
  { key: "ZC-TIRTA-2026-9E04", client: "Tirta Lounge & KTV", latency: "4.1ms", status: "VERIFIED" },
  { key: "ZC-SAKTI-2026-7B1D", client: "SMK Teknologi Lampung", latency: "3.5ms", status: "VERIFIED" },
];

export function HeroSection({
  productCount,
  onExploreCatalog,
}: {
  productCount: number;
  onExploreCatalog: () => void;
}) {
  const [activeMode, setActiveMode] = useState<"CLOUD" | "ONPREM">("CLOUD");
  const [eventIdx, setEventIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setEventIdx((prev) => (prev + 1) % LIVE_EVENTS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const currentEvent = LIVE_EVENTS[eventIdx];

  return (
    <section className="relative w-full overflow-hidden keep-dark bg-[#06080d] crt-grid text-slate-100 py-16 sm:py-24 px-4 sm:px-8 lg:px-12 border-b border-slate-800/90">
      <div className="animate-aurora pointer-events-none absolute -top-28 left-1/4 h-96 w-96 rounded-full bg-violet-600/25 blur-[110px]" />
      <div className="animate-aurora pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-emerald-500/20 blur-[110px]" />

      <div className="relative w-full max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-950/60 px-4 py-1.5 font-mono-code text-xs font-bold tracking-wider text-violet-200 uppercase shadow-[0_0_24px_rgba(139,92,246,0.28)]">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" /> ZEROCODE // NEXT-GEN SOFTWARE SUITE
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.07] text-white">
            Infrastruktur Digital{" "}
            <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
              Tanpa Kompromi
            </span>{" "}
            untuk Bisnis &amp; Sekolah.
          </h1>

          <p className="max-w-2xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Dari transaksi kasir cafe dan karaoke berkecepatan tinggi hingga otomasi E-Raport Kurikulum Merdeka &amp; manajemen sekolah terpadu. Dirancang tangguh untuk bekerja cepat secara <strong className="text-white">offline-first</strong> maupun tersinkronisasi penuh di <strong className="text-emerald-300">Cloud</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onExploreCatalog}
              className="cyber-btn inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_0_30px_rgba(139,92,246,0.4)] hover:from-violet-500 hover:to-emerald-400"
            >
              Jelajahi {productCount || 4} Solusi Unggulan <ArrowDownRight className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-4 px-2 font-mono-code text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Lisensi Resmi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-4 w-4 text-violet-400" /> Anti-Putus Internet
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 animate-float">
          <div className="relative overflow-hidden rounded-2xl border border-violet-400/35 bg-[#0b0f19]/95 p-5 sm:p-6 space-y-5 shadow-[0_25px_60px_-15px_rgba(139,92,246,0.35)] backdrop-blur-xl">
            <div className="animate-scanline pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-violet-400/10 to-transparent" />

            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-1.5 font-mono-code text-[11px] font-bold text-slate-300">license-engine.zc</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-emerald-300">
                <Activity className="h-3 w-3 animate-pulse" /> LIVE TELEMETRY
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#06080d] p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveMode("CLOUD")}
                className={`rounded-lg py-2 font-mono-code text-xs font-bold transition-all ${
                  activeMode === "CLOUD"
                    ? "bg-gradient-to-r from-violet-600 to-indigo-500 text-white shadow-[0_0_15px_rgba(139,92,246,0.45)]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Cloud SaaS
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("ONPREM")}
                className={`rounded-lg py-2 font-mono-code text-xs font-bold transition-all ${
                  activeMode === "ONPREM"
                    ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.45)]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Jual Putus Lokal
              </button>
            </div>

            <div className="rounded-xl bg-[#06080d]/95 border border-slate-800 p-4 font-mono-code text-xs space-y-2.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>MODEL LISENSI</span>
                <span className="text-violet-300 font-bold">
                  {activeMode === "CLOUD" ? "SAAS_MANAGED_CLOUD" : "PERPETUAL_ON_PREMISE"}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>OFFLINE GRACE</span>
                <span className="text-cyan-300 font-bold">14 Hari Penuh</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>STREAM AKTIVASI</span>
                <span className="text-emerald-300 font-bold">{currentEvent.key}</span>
              </div>
              <div className="pt-2 border-t border-slate-800/90 flex items-center justify-between gap-2 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {currentEvent.client}
                </span>
                <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] text-cyan-300">{currentEvent.latency}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              <div className="rounded-xl border border-slate-800 bg-[#0e1320] p-2.5">
                <p className="font-display text-lg font-bold text-white">{productCount || 4}</p>
                <p className="font-mono-code text-[10px] text-slate-400">MODUL SIAP</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0e1320] p-2.5">
                <p className="font-display text-lg font-bold text-cyan-300">&lt; 5ms</p>
                <p className="font-mono-code text-[10px] text-slate-400">RESPON LOKAL</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0e1320] p-2.5">
                <p className="font-display text-lg font-bold text-emerald-300">99.9%</p>
                <p className="font-mono-code text-[10px] text-slate-400">UPTIME SLA</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
