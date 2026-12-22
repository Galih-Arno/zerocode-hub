import { CheckCircle2, Lock, Plus, Sparkles } from "lucide-react";
import { getProductAddons, type AddonItem } from "../../lib/addonRegistry";

export function PortalAddonsPanel({
  productSlug,
  activeModules = [],
  onRequestAddon,
}: {
  productSlug: string;
  activeModules?: string[];
  onRequestAddon?: (addon: AddonItem) => void;
}) {
  const addons = getProductAddons(productSlug);
  if (addons.length === 0) return null;

  const activeSet = new Set(activeModules.map((m) => m.toLowerCase()));

  const handleRequest = (item: AddonItem) => {
    if (onRequestAddon) {
      onRequestAddon(item);
      return;
    }
    window.history.pushState({}, '', `/produk/${encodeURIComponent(productSlug)}`); window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="pt-2.5 border-t border-white/10 space-y-2">
      <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-400">
        <Sparkles className="h-3.5 w-3.5 text-lime-300" /> Modul &amp; Add-On Ekosistem
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {addons.map((item) => {
          const isActive = activeSet.has(item.code);
          return (
            <div
              key={item.code}
              className={`rounded-xl border px-3 py-2 text-[11px] flex flex-col justify-between gap-2 ${
                isActive
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-100"
                  : "border-white/10 bg-white/5 text-slate-300"
              }`}
            >
              <div className="space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-white truncate">{item.label}</span>
                  {isActive ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3 w-3 text-slate-400 shrink-0" />
                  )}
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">{item.desc}</p>
              </div>
              {!isActive && (
                <button
                  type="button"
                  onClick={() => handleRequest(item)}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-lime-300/40 bg-lime-300/15 hover:bg-lime-300/25 px-2.5 py-1 text-[10px] font-bold text-lime-200 cursor-pointer transition-colors"
                >
                  <Plus className="h-3 w-3" /> Tambah Modul
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
