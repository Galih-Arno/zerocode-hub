import { useEffect, useState } from "react";
import {
  KeyRound, LogOut, Package, Building2, CheckCircle2, Sparkles, FileSpreadsheet,
} from "lucide-react";
import type { Product } from "../catalog/CatalogView";
import { InvoicePrintView } from "../print/InvoicePrintView";
import { StudioLoginForm } from "../studio/StudioLoginForm";
import { LicenseManagerTab } from "../studio/LicenseManagerTab";
import { QuotationPipelineTab } from "../studio/QuotationPipelineTab";
import { ProductCatalogTab } from "../studio/ProductCatalogTab";
import type { InvoiceDraftContext, LicenseRow, QuotationRow } from "../studio/types";

export function AdminPanel({
  products,
  onProductsUpdated,
}: {
  products: Product[];
  onProductsUpdated: () => void;
}) {
  const [token, setToken] = useState<string>(() => localStorage.getItem("zc_admin_token") || "");
  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get("tab") === "invoice" ? "invoice" : "licenses";
  const initialProd = params.get("product") || "Raporin";

  const [subTab, setSubTab] = useState<"licenses" | "quotations" | "products" | "invoice">(initialTab);
  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [invoiceDraft, setInvoiceDraft] = useState<InvoiceDraftContext | null>(null);

  const loadData = async (t: string) => {
    const res = await fetch("/api/v1/licenses", { headers: { Authorization: `Bearer ${t}` } });
    if (res.status === 401) {
      localStorage.removeItem("zc_admin_token");
      setToken("");
      return;
    }
    const json = await res.json();
    if (json.success) setLicenses(json.data);

    const qRes = await fetch("/api/v1/quotations", { headers: { Authorization: `Bearer ${t}` } });
    if (qRes.ok) {
      const qJson = await qRes.json();
      if (qJson.success) setQuotations(qJson.data);
    }
  };

  useEffect(() => {
    if (token) loadData(token);
  }, [token]);

  if (!token) {
    return <StudioLoginForm onSuccess={(t) => setToken(t)} />;
  }

  const activeCount = licenses.filter((l) => l.status === "ACTIVE").length;

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-8 animate-fade-up">
      <div className="rounded-3xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-white to-emerald-50/70 text-slate-900 p-6 sm:p-8 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-widest text-indigo-600">
            // COMMERCIAL_OPERATIONS_HUB
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">Studio Manajemen Komersial</h1>
          <p className="text-xs sm:text-sm text-slate-600">Kontrol terpusat portofolio produk, pipeline penawaran, invoice A4, dan aktivasi lisensi klien.</p>
        </div>
        <button
          onClick={() => { localStorage.removeItem("zc_admin_token"); setToken(""); }}
          className="retro-btn inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-mono-code text-xs font-bold text-slate-700 hover:bg-rose-500 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" /> KELUAR SESI
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Produk Katalog", val: products.length, icon: Package, color: "text-emerald-600 bg-emerald-50" },
          { label: "Total Lisensi Terbit", val: licenses.length, icon: KeyRound, color: "text-cyan-600 bg-cyan-50" },
          { label: "Lisensi Status Aktif", val: activeCount, icon: CheckCircle2, color: "text-indigo-600 bg-indigo-50" },
          { label: "Institusi Klien", val: new Set(licenses.map((l) => l.org)).size, icon: Building2, color: "text-amber-600 bg-amber-50" },
        ].map((kpi, i) => (
          <div key={i} className="ag-card rounded-xl p-5 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-xs font-semibold text-slate-400">{kpi.label}</p>
              <p className="text-2xl font-extrabold text-slate-950 mt-1">{kpi.val}</p>
            </div>
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${kpi.color}`}>
              <kpi.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "licenses", label: "Manajemen Lisensi & Klien", icon: KeyRound },
          { id: "quotations", label: `Penawaran Masuk (${quotations.filter((q) => q.status === "NEW").length} Baru)`, icon: Sparkles },
          { id: "products", label: `Manajemen Produk Jual (${products.length})`, icon: Package },
          { id: "invoice", label: "Invoice A4 & Tagihan", icon: FileSpreadsheet },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              subTab === t.id
                ? "bg-[#0f1412] text-emerald-300 border border-[#1c2420] shadow-[2px_2px_0px_#059669]"
                : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {subTab === "invoice" && (
        <InvoicePrintView
          defaultProduct={initialProd}
          draftContext={invoiceDraft}
          onLicenseProvisioned={() => loadData(token)}
        />
      )}
      {subTab === "licenses" && (
        <LicenseManagerTab token={token} products={products} licenses={licenses} onReload={() => loadData(token)} />
      )}
      {subTab === "quotations" && (
        <QuotationPipelineTab
          token={token}
          quotations={quotations}
          onReload={() => loadData(token)}
          onCreateInvoiceFromQuote={(ctx) => {
            setInvoiceDraft(ctx);
            setSubTab("invoice");
          }}
        />
      )}
      {subTab === "products" && (
        <ProductCatalogTab token={token} products={products} onProductsUpdated={onProductsUpdated} />
      )}
    </div>
  );
}
