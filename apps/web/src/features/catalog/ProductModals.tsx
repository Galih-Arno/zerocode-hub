import { useState } from "react";
import { ArrowUpRight, Cpu, ExternalLink, X } from "lucide-react";
import type { Product } from "./CatalogView";
import { AddonConfigurator, useProductAddons } from "./AddonConfigurator";

export function ProductSpecModal({
  product,
  onClose,
  onRequestQuote,
}: {
  product: Product | null;
  onClose: () => void;
  onRequestQuote: (p: Product) => void;
}) {
  const { subCategories, addons, loading: addonsLoading } = useProductAddons(product?.slug ?? null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">("YEARLY");
  const [selectedModules, setSelectedModules] = useState<string[]>([]);

  if (!product) return null;
  const activeCat = selectedCategory || subCategories[0]?.code || "all";
  const toggleModule = (code: string) =>
    setSelectedModules((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 backdrop-blur-sm p-4 pt-6 pb-8 overflow-y-auto">
      <div className="animate-fade-up w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-slate-900 bg-white p-6 sm:p-8 shadow-[6px_6px_0_#0f172a] space-y-5 text-slate-900 my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase text-indigo-600">
              <Cpu className="h-3.5 w-3.5" /> MODULE_SPEC // {product.slug}
            </span>
            <h3 className="font-display text-2xl font-extrabold text-slate-950 mt-1">{product.name}</h3>
            <p className="text-sm font-semibold text-indigo-600">{product.tagline}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
          {product.description}
        </p>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="font-mono-code font-bold text-indigo-700">CLOUD TERKELOLA</p>
            <p className="text-slate-600 mt-1">Akses daring aman, SSL otomatis, dan pemeliharaan sistem terpusat tanpa repot teknis.</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <p className="font-mono-code font-bold text-emerald-700">SKEMA LANGGANAN</p>
            <p className="text-slate-600 mt-1">Pendampingan onboarding, pembaruan fitur berkala, dan dukungan teknis terkelola selama masa langganan.</p>
          </div>
        </div>

        <AddonConfigurator
          subCategories={subCategories}
          addons={addons}
          loading={addonsLoading}
          selectedCategory={activeCat}
          onCategoryChange={setSelectedCategory}
          cycle={cycle}
          onCycleChange={setCycle}
          selectedModules={selectedModules}
          onToggleModule={toggleModule}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          {product.demo_url && (
            <a
              href={product.demo_url}
              target="_blank"
              rel="noreferrer"
              className="ag-btn inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300"
            >
              Live Demo <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              const target = product;
              onClose();
              onRequestQuote(target);
            }}
            className="ag-btn inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-600"
          >
            Pilih Paket & Beli Lisensi <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
