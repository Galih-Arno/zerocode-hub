import { ArrowUpRight, Layers, CheckCircle2, Shield, ShoppingBag, Play } from "lucide-react";
import { Reveal, InteractiveTiltCard } from "./Reveal";
import type { Product } from "./CatalogView";
import type { ProductPlan } from "./DirectCheckoutModal";

const CARD_THEMES = [
  {
    topBg: "bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600",
    pill: "bg-lime-300 text-slate-950 border-slate-950",
    sub: "text-indigo-700",
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
  },
  {
    topBg: "bg-gradient-to-br from-cyan-500 via-sky-600 to-blue-700",
    pill: "bg-amber-300 text-slate-950 border-slate-950",
    sub: "text-cyan-700",
    btn: "bg-cyan-400 hover:bg-cyan-500 text-slate-950",
  },
  {
    topBg: "bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700",
    pill: "bg-pink-300 text-slate-950 border-slate-950",
    sub: "text-emerald-700",
    btn: "bg-emerald-400 hover:bg-emerald-500 text-slate-950",
  },
  {
    topBg: "bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600",
    pill: "bg-cyan-300 text-slate-950 border-slate-950",
    sub: "text-orange-700",
    btn: "bg-amber-300 hover:bg-amber-400 text-slate-950",
  },
];

interface Props {
  product: Product;
  index: number;
  plans: ProductPlan[];
  onCheckout: (product: Product) => void;
  onShowSpec: (product: Product) => void;
  onOpenDemo: (product: Product) => void;
}

export function ProductCatalogCard({ product: p, index: idx, plans, onCheckout, onShowSpec, onOpenDemo }: Props) {
  const theme = CARD_THEMES[idx % CARD_THEMES.length];
  const lowestPlan = plans.reduce<ProductPlan | null>(
    (min, cur) => (!min || cur.price_idr < min.price_idr ? cur : min),
    null
  );

  return (
    <Reveal delayMs={idx * 110}>
      <InteractiveTiltCard className="zc-neo-card group h-full flex flex-col justify-between rounded-3xl bg-white overflow-hidden">
        <div>
          <div className={`${theme.topBg} p-5 text-white relative overflow-hidden`}>
            <span className="pointer-events-none absolute -right-2 -bottom-4 font-display text-7xl font-black text-white/15 select-none transition-transform duration-500 group-hover:scale-125 group-hover:-rotate-6">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-code text-[10px] font-black tracking-wider ${theme.pill}`}>
                <Layers className="h-3 w-3" /> {p.category}
              </span>
              <span className="font-mono-code text-xs font-black text-white/90">
                #{String(idx + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="relative z-10 mt-4 font-display text-2xl font-black tracking-tight text-white">
              {p.name}
            </h3>
          </div>

          <div className="p-5">
            <p className={`text-xs font-bold leading-snug ${theme.sub}`}>{p.tagline}</p>

            {p.slug === "kasirin" && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {["KASIRIN Kafe", "KASIRIN Karaoke", "KASIRIN UMKM", "+ Custom Usaha"].map((preset) => (
                  <span
                    key={preset}
                    className="rounded-lg border border-slate-950 bg-lime-200 px-2 py-0.5 font-mono-code text-[10px] font-black text-slate-950"
                  >
                    {preset}
                  </span>
                ))}
              </div>
            )}

            {lowestPlan && (
              <div className="mt-3 rounded-2xl bg-slate-950 text-white px-3.5 py-2.5">
                <span className="block font-mono-code text-[10px] uppercase text-lime-300">
                  Mulai Dari • {plans.length} Opsi Lisensi
                </span>
                <span className="font-display text-lg font-black">
                  Rp {Math.round(lowestPlan.price_idr).toLocaleString("id-ID")}
                </span>
              </div>
            )}

            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-3">
              {p.description}
            </p>

            <ul className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 font-mono-code text-[11px] font-semibold text-slate-700">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Langganan Bulanan &amp; Tahunan
              </li>
              <li className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Serial Aktivasi &amp; Support Studio
              </li>
            </ul>
          </div>
        </div>

        <div className="px-5 pb-5 space-y-2.5">
          <button
            onClick={() => onCheckout(p)}
            className={`zc-neo-btn zc-shimmer-btn w-full inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-wide cursor-pointer ${theme.btn}`}
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Beli Lisensi Sekarang
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onShowSpec(p)}
              className="zc-neo-btn rounded-xl bg-amber-200 hover:bg-amber-300 px-3.5 py-2 font-mono-code text-xs font-black text-slate-950 cursor-pointer"
            >
              SPEC
            </button>
            <button
              onClick={() => onOpenDemo(p)}
              className="zc-neo-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 hover:bg-fuchsia-600 px-4 py-2 text-xs font-black text-white cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Live Demo
              {p.demo_url && <ArrowUpRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </InteractiveTiltCard>
    </Reveal>
  );
}
