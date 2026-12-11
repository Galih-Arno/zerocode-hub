import { useEffect, useState } from "react";
import { ArrowDownRight, Sparkles, ShieldCheck, WifiOff, CheckCircle2, Activity } from "lucide-react";

const LIVE_EVENTS = [
  { key: "ZC-PAPARU-2026-8F2A", client: "Kopi Senja Roastery", latency: "3.2ms" },
  { key: "ZC-RAPORIN-2026-41C9", client: "SMK PGRI Pasir Sakti", latency: "2.8ms" },
  { key: "ZC-TIRTA-2026-9E04", client: "Tirta Lounge & KTV", latency: "4.1ms" },
  { key: "ZC-SAKTI-2026-7B1D", client: "SMK Teknologi Lampung", latency: "3.5ms" },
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
    <section className="relative w-full overflow-hidden py-16 sm:py-24 px-4 sm:px-8 lg:px-12 border-b border-slate-200/80">
      <div className="animate-orb pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-indigo-400/15 blur-[100px]" />
      <div className="animate-orb pointer-events-none absolute -bottom-24 right-1/5 h-96 w-96 rounded-full bg-emerald-400/15 blur-[100px]" />

      <div className="relative w-full max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/90 px-4 py-1.5 font-mono-code text-xs font-semibold tracking-wide text-indigo-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" /> ZEROCODE // NEXT-GEN SOFTWARE SUITE
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-tight leading-[1.06] text-slate-950">
            Infrastruktur Digital{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent">
              Tanpa Kompromi
            </span>{" "}
            untuk Bisnis &amp; Sekolah.
          </h1>

          <p className="max-w-2xl text-slate-600 text-base sm:text-lg leading-relaxed">
            Dari transaksi kasir cafe dan karaoke berkecepatan tinggi hingga otomasi E-Raport Kurikulum Merdeka &amp; manajemen sekolah terpadu. Dirancang ringan untuk bekerja cepat secara <strong className="font-semibold text-slate-900">offline-first</strong> maupun tersinkronisasi penuh di <strong className="font-semibold text-indigo-600">Cloud</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onExploreCatalog}
              className="ag-btn inline-flex items-center gap-2 rounded-full bg-slate-950 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-950/15 hover:bg-indigo-600"
            >
              Jelajahi {productCount || 4} Solusi Unggulan <ArrowDownRight className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-4 px-2 font-mono-code text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Lisensi Resmi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-4 w-4 text-indigo-600" /> Anti-Putus Internet
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 animate-float">
          <div className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 space-y-5 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-1.5 font-mono-code text-[11px] font-semibold text-slate-500">license-engine.zc</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-emerald-700">
                <Activity className="h-3 w-3 animate-pulse" /> LIVE TELEMETRY
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveMode("CLOUD")}
                className={`rounded-xl py-2 font-mono-code text-xs font-bold transition-all ${
                  activeMode === "CLOUD"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Cloud SaaS
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("ONPREM")}
                className={`rounded-xl py-2 font-mono-code text-xs font-bold transition-all ${
                  activeMode === "ONPREM"
                    ? "bg-white text-emerald-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Jual Putus Lokal
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 font-mono-code text-xs space-y-2.5">
              <div className="flex items-center justify-between text-slate-500">
                <span>MODEL LISENSI</span>
                <span className="text-indigo-600 font-bold">
                  {activeMode === "CLOUD" ? "SAAS_MANAGED_CLOUD" : "PERPETUAL_ON_PREMISE"}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span>OFFLINE GRACE</span>
                <span className="text-slate-900 font-bold">14 Hari Penuh</span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span>STREAM AKTIVASI</span>
                <span className="text-emerald-600 font-bold">{currentEvent.key}</span>
              </div>
              <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> {currentEvent.client}
                </span>
                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600">
                  {currentEvent.latency}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3">
                <p className="font-display text-lg font-extrabold text-slate-950">{productCount || 4}</p>
                <p className="font-mono-code text-[10px] font-semibold text-slate-500">MODUL SIAP</p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3">
                <p className="font-display text-lg font-extrabold text-indigo-600">&lt; 5ms</p>
                <p className="font-mono-code text-[10px] font-semibold text-slate-500">RESPON LOKAL</p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3">
                <p className="font-display text-lg font-extrabold text-emerald-600">99.9%</p>
                <p className="font-mono-code text-[10px] font-semibold text-slate-500">UPTIME SLA</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
