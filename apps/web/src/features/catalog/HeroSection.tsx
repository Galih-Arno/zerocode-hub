import { useState } from "react";
import { Terminal, ArrowDownRight, Sparkles, ShieldCheck, WifiOff, Server, CheckCircle2 } from "lucide-react";

export function HeroSection({
  productCount,
  onExploreCatalog,
}: {
  productCount: number;
  onExploreCatalog: () => void;
}) {
  const [activeMode, setActiveMode] = useState<"CLOUD" | "ONPREM">("CLOUD");

  return (
    <section className="relative w-full overflow-hidden bg-[#0c1210] crt-grid text-[#f6f3eb] py-16 sm:py-24 px-4 sm:px-8 lg:px-12 border-b-2 border-[#1c2420]">
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-10 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="relative w-full max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-950/80 px-3.5 py-1.5 font-mono-code text-xs font-bold tracking-wider text-emerald-300 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" /> ZEROCODE // COMMERCIAL SOFTWARE SUITE
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.08] text-[#fffdf9]">
            Infrastruktur Digital{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
              Tanpa Kompromi
            </span>{" "}
            untuk Bisnis &amp; Sekolah.
          </h1>

          <p className="max-w-2xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Dari transaksi kasir cafe dan karaoke berkecepatan tinggi hingga otomasi E-Raport Kurikulum Merdeka &amp; manajemen sekolah terpadu. Dirancang tangguh untuk bekerja cepat secara <strong>offline-first</strong> maupun tersinkronisasi penuh di <strong>Cloud</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              onClick={onExploreCatalog}
              className="retro-btn inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300 transition-colors"
            >
              Jelajahi {productCount || 4} Solusi Unggulan <ArrowDownRight className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-4 px-2 font-mono-code text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Lisensi Resmi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-4 w-4 text-amber-400" /> Anti-Putus Internet
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 animate-float">
          <div className="glass-dark rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-1.5 font-mono-code text-[11px] font-bold text-slate-400">license-engine.zc</span>
              </div>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-code text-[10px] font-bold text-emerald-300">
                STATUS: ONLINE
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#090d0c] p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveMode("CLOUD")}
                className={`rounded-lg py-2 font-mono-code text-xs font-bold transition-all ${
                  activeMode === "CLOUD" ? "bg-emerald-500 text-slate-950 shadow-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                Cloud SaaS
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("ONPREM")}
                className={`rounded-lg py-2 font-mono-code text-xs font-bold transition-all ${
                  activeMode === "ONPREM" ? "bg-amber-400 text-slate-950 shadow-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                Jual Putus Lokal
              </button>
            </div>

            <div className="rounded-xl bg-[#090d0c]/90 border border-slate-800/90 p-4 font-mono-code text-xs space-y-2.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>MODEL LISENSI</span>
                <span className="text-emerald-300 font-bold">
                  {activeMode === "CLOUD" ? "SAAS_MANAGED_CLOUD" : "PERPETUAL_ON_PREMISE"}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>OFFLINE GRACE WINDOW</span>
                <span className="text-amber-300 font-bold">14 Hari Penuh</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>ARSITEKTUR ENGINE</span>
                <span className="text-slate-200 font-bold">Rust Core + React UI</span>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {activeMode === "CLOUD"
                    ? "Server terkelola, backup otomatis, siap pakai < 24 jam."
                    : "Instalasi server mandiri di sekolah/outlet tanpa biaya bulanan."}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              <div className="rounded-lg border border-slate-800 bg-[#111815] p-2.5">
                <p className="font-display text-lg font-bold text-white">{productCount || 4}</p>
                <p className="font-mono-code text-[10px] text-slate-400">MODUL SIAP</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#111815] p-2.5">
                <p className="font-display text-lg font-bold text-emerald-300">&lt; 5ms</p>
                <p className="font-mono-code text-[10px] text-slate-400">RESPON LOKAL</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#111815] p-2.5">
                <p className="font-display text-lg font-bold text-amber-300">99.9%</p>
                <p className="font-mono-code text-[10px] text-slate-400">UPTIME SLA</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
