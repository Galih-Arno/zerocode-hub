import { ArrowRight, CheckCircle2, Layers, Sparkles } from "lucide-react";
import type { Product } from "../catalog/CatalogView";
import type { ProductPlan } from "../../lib/types";
import { ProductDetailPage } from "../catalog/ProductDetailPage";

const ROADMAP_SLUGS = new Set(["netin", "klinikin", "sewain"]);
const THEMES = [
  { hdr: "from-indigo-600 via-violet-600 to-fuchsia-600", pill: "bg-lime-300 text-slate-950" },
  { hdr: "from-cyan-500 via-sky-600 to-blue-700", pill: "bg-amber-300 text-slate-950" },
  { hdr: "from-emerald-500 via-teal-600 to-cyan-700", pill: "bg-pink-300 text-slate-950" },
  { hdr: "from-amber-500 via-orange-500 to-rose-600", pill: "bg-cyan-300 text-slate-950" },
];
const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

interface Props {
  products: Product[];
  plans: ProductPlan[];
  ownedSlugs: Set<string>;
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
  onOrderCreated: () => void;
  onRequireAuth: (mode: "login" | "register", slug: string, plan: string, returnUrl: string) => void;
}

export function PortalCatalogTab({
  products,
  plans,
  ownedSlugs,
  selectedSlug,
  onSelectSlug,
  onOrderCreated,
  onRequireAuth,
}: Props) {
  if (selectedSlug) {
    return (
      <div className="space-y-4">
        <ProductDetailPage
          mode="portal"
          slug={selectedSlug}
          search=""
          products={products}
          onBack={() => onSelectSlug(null)}
          onNavigate={() => onSelectSlug(null)}
          onRequireAuth={onRequireAuth}
          onOrderCreated={() => {
            onSelectSlug(null);
            onOrderCreated();
          }}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {products.map((prod, idx) => {
        const isRoadmap =
          prod.category.toUpperCase().includes("ROADMAP") ||
          ROADMAP_SLUGS.has(prod.slug.toLowerCase());
        const prodPlans = plans.filter((pl) => pl.product_slug === prod.slug);
        const lowest = prodPlans.reduce<ProductPlan | null>(
          (min, cur) => (!min || cur.price_idr < min.price_idr ? cur : min),
          null
        );
        const owned = ownedSlugs.has(prod.slug.toLowerCase());
        const theme = THEMES[idx % THEMES.length];

        return (
          <div
            key={prod.id}
            className="zc-neo-card zc-neu-card-hover rounded-3xl bg-white overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div
                className={`bg-gradient-to-br ${
                  isRoadmap ? "from-slate-700 via-slate-800 to-slate-950" : theme.hdr
                } px-5 py-4 text-white flex items-start justify-between gap-2`}
              >
                <div className="space-y-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border border-slate-950 px-2.5 py-0.5 font-mono-code text-[10px] font-black uppercase ${
                      isRoadmap ? "bg-amber-300 text-slate-950" : theme.pill
                    }`}
                  >
                    {isRoadmap ? <Sparkles className="h-3 w-3" /> : <Layers className="h-3 w-3" />}
                    {prod.category}
                  </span>
                  <h3 className="font-display text-2xl font-black tracking-tight">{prod.name}</h3>
                </div>
                {owned && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur-xs border border-white/40 px-2.5 py-1 text-[10px] font-bold">
                    <CheckCircle2 className="h-3 w-3 text-lime-300" /> SUDAH AKTIF
                  </span>
                )}
              </div>

              <div className="p-5 space-y-2.5">
                <p className="text-xs font-bold text-slate-700 leading-snug">{prod.tagline}</p>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{prod.description}</p>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80">
                  {isRoadmap ? (
                    <span className="font-mono-code text-[11px] font-bold text-amber-700">
                      Tahap Pengembangan (Roadmap)
                    </span>
                  ) : (
                    <span className="text-xs text-slate-600">
                      {lowest ? (
                        <>
                          Mulai <strong className="font-mono-code text-slate-900">{fmtRp(lowest.price_idr)}</strong>
                          {lowest.billing_cycle === "MONTHLY" ? "/bln" : "/thn"}
                        </>
                      ) : (
                        <strong>Harga Modular (À La Carte)</strong>
                      )}
                    </span>
                  )}
                  <span className="font-mono-code text-[10px] font-bold text-indigo-600">
                    {isRoadmap ? "Segera Hadir" : `${prodPlans.length || 1} Opsi Paket`}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-5 pb-5">
              {isRoadmap ? (
                <button
                  type="button"
                  disabled
                  className="w-full rounded-xl border border-slate-300 bg-slate-100 py-3 text-xs font-bold text-slate-400 cursor-not-allowed"
                >
                  Segera Hadir (Roadmap)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectSlug(prod.slug)}
                  className="zc-neu-btn-primary zc-shimmer-btn w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold cursor-pointer"
                >
                  Konfigurasi Paket &amp; Modul <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
