import { useEffect, useState } from "react";
import { Check, Layers } from "lucide-react";

export interface SubCategory {
  code: string;
  label: string;
}

export interface ProductAddon {
  id: string;
  product_id: string;
  product_slug: string;
  code: string;
  name: string;
  description: string;
  category_tags: string[];
  price_monthly_idr: number;
  price_yearly_idr: number;
  is_active: boolean;
  sort_order: number;
}

interface AddonPayload {
  sub_categories: SubCategory[];
  addons: ProductAddon[];
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function useProductAddons(productSlug: string | null) {
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [addons, setAddons] = useState<ProductAddon[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!productSlug) return;
    let active = true;
    setLoading(true);
    fetch(`/api/v1/products/${encodeURIComponent(productSlug)}/addons`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: { success?: boolean; data?: AddonPayload }) => {
        if (!active || !j?.success || !j.data) return;
        setSubCategories(Array.isArray(j.data.sub_categories) ? j.data.sub_categories : []);
        setAddons(Array.isArray(j.data.addons) ? j.data.addons : []);
      })
      .catch(() => {
        if (!active) return;
        setSubCategories([]);
        setAddons([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productSlug]);

  return { subCategories, addons, loading };
}

interface Props {
  subCategories: SubCategory[];
  addons: ProductAddon[];
  loading: boolean;
  selectedCategory: string;
  onCategoryChange: (code: string) => void;
  cycle: "MONTHLY" | "YEARLY";
  onCycleChange?: (cycle: "MONTHLY" | "YEARLY") => void;
  selectedModules: string[];
  onToggleModule: (code: string) => void;
}

export function AddonConfigurator({
  subCategories,
  addons,
  loading,
  selectedCategory,
  onCategoryChange,
  cycle,
  onCycleChange,
  selectedModules,
  onToggleModule,
}: Props) {
  const filteredAddons = addons.filter((a) => {
    if (!selectedCategory || selectedCategory === "all") return true;
    return Array.isArray(a.category_tags) && a.category_tags.includes(selectedCategory);
  });

  const totalSelected = addons
    .filter((a) => selectedModules.includes(a.code))
    .reduce((sum, a) => sum + (cycle === "MONTHLY" ? a.price_monthly_idr : a.price_yearly_idr), 0);

  if (loading) {
    return (
      <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
        Memuat kategori &amp; modul add-on...
      </div>
    );
  }

  if (addons.length === 0) return null;

  return (
    <div className="space-y-3 rounded-2xl border-2 border-slate-900 bg-slate-50/90 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
          <Layers className="h-3.5 w-3.5 text-indigo-600" />
          Pilih Kategori &amp; Modul À La Carte
        </p>
        {onCycleChange && (
          <div className="inline-flex rounded-full border-2 border-slate-900 bg-white p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => onCycleChange("MONTHLY")}
              className={`rounded-full px-3 py-1 transition-all cursor-pointer ${
                cycle === "MONTHLY" ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => onCycleChange("YEARLY")}
              className={`rounded-full px-3 py-1 transition-all cursor-pointer ${
                cycle === "YEARLY" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Tahunan (Hemat 2 Bln)
            </button>
          </div>
        )}
      </div>

      {subCategories.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {subCategories.map((cat) => {
            const active = selectedCategory === cat.code;
            return (
              <button
                type="button"
                key={cat.code}
                onClick={() => onCategoryChange(cat.code)}
                className={`rounded-full border-2 border-slate-900 px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-lime-200 text-slate-950 shadow-[2px_2px_0_#0f172a]"
                    : "bg-white text-slate-700 hover:bg-amber-50"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-2">
        {filteredAddons.map((addon) => {
          const checked = selectedModules.includes(addon.code);
          const price = cycle === "MONTHLY" ? addon.price_monthly_idr : addon.price_yearly_idr;
          return (
            <button
              type="button"
              key={addon.code}
              onClick={() => onToggleModule(addon.code)}
              className={`text-left rounded-xl border-2 p-3 transition-all cursor-pointer ${
                checked
                  ? "border-slate-900 bg-lime-100 shadow-[3px_3px_0_#0f172a]"
                  : "border-slate-200 bg-white hover:border-slate-900"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 border-slate-900 ${
                      checked ? "bg-indigo-600 text-white" : "bg-white"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="text-xs font-extrabold text-slate-950 leading-snug">{addon.name}</span>
                </div>
                <span className="shrink-0 font-mono-code text-[11px] font-extrabold text-indigo-700">
                  {fmtRp(price)}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug mt-1.5 pl-6">{addon.description}</p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-slate-600">
          Platform dasar <strong className="text-emerald-700">Rp 0</strong> •{" "}
          <strong>{selectedModules.length}</strong> modul dipilih
        </span>
        <span className="font-display text-base font-extrabold text-indigo-700">
          {selectedModules.length > 0 ? `${fmtRp(totalSelected)} / ${cycle === "MONTHLY" ? "bln" : "thn"}` : "Pilih min. 1 modul"}
        </span>
      </div>
    </div>
  );
}
