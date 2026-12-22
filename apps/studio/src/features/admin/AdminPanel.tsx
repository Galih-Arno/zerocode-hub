import { useEffect, useState } from "react";
import {
  KeyRound, LogOut, Package, Building2, CheckCircle2, Sparkles, FileSpreadsheet, Wallet, MessageCircle,
} from "lucide-react";
import type { Product } from "../catalog/CatalogView";
import { InvoicePrintView } from "../print/InvoicePrintView";
import { StudioLoginForm } from "../studio/StudioLoginForm";
import { LicenseManagerTab } from "../studio/LicenseManagerTab";
import { QuotationPipelineTab } from "../studio/QuotationPipelineTab";
import { ProductCatalogTab } from "../studio/ProductCatalogTab";
import { OrganizationsTab } from "../studio/OrganizationsTab";
import { OrdersFulfillmentTab } from "../studio/OrdersFulfillmentTab";
import { ReleaseManagerTab } from "../studio/ReleaseManagerTab";
import { ConciergeSettingsTab } from "../studio/ConciergeSettingsTab";
import type { InvoiceDraftContext, LicenseRow, OrganizationRow, QuotationRow } from "../studio/types";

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

  const [subTab, setSubTab] = useState<"orders" | "licenses" | "organizations" | "quotations" | "products" | "releases" | "invoice" | "settings">(initialTab);
  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationRow[]>([]);
  const [verifyingOrdersCount, setVerifyingOrdersCount] = useState(0);
  const [invoiceDraft, setInvoiceDraft] = useState<InvoiceDraftContext | null>(null);

  const loadData = async (t: string) => {
    const headers = { Authorization: `Bearer ${t}` };
    const res = await fetch("/api/v1/licenses", { headers });
    if (res.status === 401) {
      localStorage.removeItem("zc_admin_token");
      setToken("");
      return;
    }
    const json = await res.json();
    if (json.success) setLicenses(json.data);

    const [qRes, oRes, ordRes] = await Promise.all([
      fetch("/api/v1/quotations", { headers }),
      fetch("/api/v1/organizations", { headers }),
      fetch("/api/v1/admin/orders", { headers }),
    ]);
    if (qRes.ok) {
      const qJson = await qRes.json();
      if (qJson.success) setQuotations(qJson.data);
    }
    if (oRes.ok) {
      const oJson = await oRes.json();
      if (oJson.success) setOrganizations(oJson.data);
    }
    if (ordRes.ok) {
      const ordJson = await ordRes.json();
      if (ordJson.success && Array.isArray(ordJson.data)) {
        setVerifyingOrdersCount(ordJson.data.filter((x: { status: string }) => x.status === "VERIFYING").length);
      }
    }
  };

  useEffect(() => {
    if (!token) return;
    loadData(token);
    const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
    let timer = window.setTimeout(() => {
      localStorage.removeItem("zc_admin_token");
      setToken("");
    }, IDLE_TIMEOUT_MS);
    const resetIdle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        localStorage.removeItem("zc_admin_token");
        setToken("");
      }, IDLE_TIMEOUT_MS);
    };
    window.addEventListener("mousemove", resetIdle, { passive: true });
    window.addEventListener("keydown", resetIdle);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("mousemove", resetIdle);
      window.removeEventListener("keydown", resetIdle);
    };
  }, [token]);

  if (!token) {
    return <StudioLoginForm onSuccess={(t) => setToken(t)} />;
  }

  const activeCount = licenses.filter((l) => l.status === "ACTIVE").length;
  const totalRevenue = organizations.reduce((acc, o) => acc + Number(o.paid_revenue || 0), 0);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 space-y-7">
      <div className="no-print zc-neu-card zc-neu-stagger rounded-3xl overflow-hidden">
        <div className="h-2.5 bg-gradient-to-r from-indigo-600 via-cyan-400 to-lime-300 border-b-2 border-slate-900" />
        <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="zc-neu-pill inline-block rounded-full px-3 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">
            COMMERCIAL OPERATIONS HUB
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">Studio Manajemen Komersial</h1>
          <p className="text-xs sm:text-sm text-slate-600">Kontrol terpusat portofolio produk, direktori klien, pipeline penawaran, invoice A4, dan aktivasi lisensi.</p>
        </div>
        <button
          onClick={() => { localStorage.removeItem("zc_admin_token"); setToken(""); }}
          className="bg-rose-100 hover:bg-rose-200 border-2 border-slate-900 shadow-[3px_3px_0_#0f172a] inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-mono-code text-xs font-extrabold text-rose-900 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> KELUAR SESI
        </button>
        </div>
      </div>

      <div className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Omzet Lunas", val: `Rp ${totalRevenue.toLocaleString("id-ID")}`, icon: Wallet, bg: "bg-emerald-300" },
          { label: "Lisensi Status Aktif", val: `${activeCount} / ${licenses.length}`, icon: CheckCircle2, bg: "bg-lime-300" },
          { label: "Institusi Klien", val: organizations.length || new Set(licenses.map((l) => l.org)).size, icon: Building2, bg: "bg-amber-300" },
          { label: "Modul Katalog Aktif", val: products.length, icon: Package, bg: "bg-cyan-300" },
        ].map((kpi, i) => (
          <div key={i} style={{ animationDelay: `${i * 60}ms` }} className="zc-neu-card zc-neu-card-hover zc-neu-stagger rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-600">{kpi.label}</p>
              <p className="font-display text-xl sm:text-2xl font-black text-slate-950 mt-1">{kpi.val}</p>
            </div>
            <div className={`${kpi.bg} border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] h-11 w-11 rounded-2xl flex items-center justify-center text-slate-950`}>
              <kpi.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="no-print zc-neu-inset inline-flex flex-wrap gap-1.5 rounded-2xl p-1.5">
        {[
          { id: "orders", label: verifyingOrdersCount > 0 ? `Pesanan (${verifyingOrdersCount} Baru)` : "Pesanan", icon: FileSpreadsheet },
          { id: "licenses", label: "Lisensi", icon: KeyRound },
          { id: "organizations", label: `Klien (${organizations.length})`, icon: Building2 },
          { id: "quotations", label: `Penawaran (${quotations.filter((q) => q.status === "NEW").length})`, icon: Sparkles },
          { id: "invoice", label: "Invoice A4", icon: FileSpreadsheet },
          { id: "products", label: `Produk (${products.length})`, icon: Package },
          { id: "releases", label: "Installer", icon: Package },
          { id: "settings", label: "Kontak", icon: MessageCircle },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
              subTab === t.id
                ? "zc-neu-btn-primary text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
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
      {subTab === "orders" && <OrdersFulfillmentTab token={token} onApproved={() => loadData(token)} />}
      {subTab === "organizations" && <OrganizationsTab token={token} organizations={organizations} onReload={() => loadData(token)} />}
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
      {subTab === "releases" && <ReleaseManagerTab token={token} products={products} />}
      {subTab === "settings" && <ConciergeSettingsTab token={token} />}
    </div>
  );
}
