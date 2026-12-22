import {
  Building2, FileSpreadsheet, KeyRound, Menu, MessageCircle, Package, Sparkles, X,
} from "lucide-react";
import { useState } from "react";

export type StudioTab =
  | "orders"
  | "licenses"
  | "organizations"
  | "quotations"
  | "products"
  | "releases"
  | "settings";

interface Props {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  verifyingOrdersCount: number;
  newQuotationsCount: number;
  orgsCount: number;
  productsCount: number;
}

export function StudioSidebar({
  activeTab,
  onSelectTab,
  verifyingOrdersCount,
  newQuotationsCount,
  orgsCount,
  productsCount,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const groups: { title: string; items: { id: StudioTab; label: string; badge?: string; icon: typeof Package }[] }[] = [
    {
      title: "Operasional",
      items: [
        { id: "orders", label: "Pesanan", badge: verifyingOrdersCount > 0 ? `${verifyingOrdersCount} Baru` : undefined, icon: FileSpreadsheet },
        { id: "quotations", label: "Penawaran", badge: newQuotationsCount > 0 ? `${newQuotationsCount}` : undefined, icon: Sparkles },
      ],
    },
    {
      title: "Pelanggan & Akses",
      items: [
        { id: "licenses", label: "Lisensi", icon: KeyRound },
        { id: "organizations", label: "Klien", badge: orgsCount > 0 ? `${orgsCount}` : undefined, icon: Building2 },
      ],
    },
    {
      title: "Katalog & Sistem",
      items: [
        { id: "products", label: "Produk", badge: productsCount > 0 ? `${productsCount}` : undefined, icon: Package },
        { id: "releases", label: "Installer", icon: Package },
        { id: "settings", label: "Kontak", icon: MessageCircle },
      ],
    },
  ];

  const navBody = (
    <nav className="zc-neu-card rounded-3xl p-4 space-y-5">
      {groups.map((g) => (
        <div key={g.title} className="space-y-1.5">
          <p className="px-2.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-slate-500">
            {g.title}
          </p>
          <div className="space-y-1">
            {g.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "zc-neu-btn-primary text-white"
                      : "text-slate-700 hover:bg-white/70 hover:text-slate-950"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono-code text-[10px] font-black ${
                        active ? "bg-lime-300 text-slate-950" : "bg-indigo-100 text-indigo-800"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      <div className="no-print lg:hidden mb-3">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="zc-neu-btn inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 cursor-pointer"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          {mobileOpen ? "Tutup Menu" : "Menu Studio"}
        </button>
        {mobileOpen && <div className="mt-2">{navBody}</div>}
      </div>
      <aside className="no-print hidden lg:block lg:w-60 shrink-0">
        <div className="sticky top-20">{navBody}</div>
      </aside>
    </>
  );
}
