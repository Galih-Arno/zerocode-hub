import { useEffect, useState } from "react";
import { Building2, CheckCircle2, Package, Wallet } from "lucide-react";
import type { Product } from "../catalog/CatalogView";
import { StudioLoginForm } from "../studio/StudioLoginForm";
import { StudioSidebar, type StudioTab } from "../studio/StudioSidebar";
import { LicenseManagerTab } from "../studio/LicenseManagerTab";
import { QuotationPipelineTab } from "../studio/QuotationPipelineTab";
import { ProductCatalogTab } from "../studio/ProductCatalogTab";
import { OrganizationsTab } from "../studio/OrganizationsTab";
import { OrdersFulfillmentTab } from "../studio/OrdersFulfillmentTab";
import { ReleaseManagerTab } from "../studio/ReleaseManagerTab";
import { ConciergeSettingsTab } from "../studio/ConciergeSettingsTab";
import type { LicenseRow, OrganizationRow, QuotationRow } from "../studio/types";

const TAB_TITLES: Record<StudioTab, string> = {
  orders: "Pesanan Masuk & Verifikasi",
  quotations: "Pipeline Penawaran",
  licenses: "Manajemen Lisensi",
  organizations: "Direktori Institusi Klien",
  products: "Katalog Produk & Harga",
  releases: "Rilis Installer",
  settings: "Kontak & Pengaturan",
};

export function AdminPanel({
  token,
  onTokenChange,
  products,
  onProductsUpdated,
}: {
  token: string;
  onTokenChange: (t: string) => void;
  products: Product[];
  onProductsUpdated: () => void;
}) {
  const params = new URLSearchParams(window.location.search);
  const initialTab: StudioTab = "orders";
  const initialProd = params.get("product") || "Raporin";

  const [subTab, setSubTab] = useState<StudioTab>(initialTab);
  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationRow[]>([]);
  const [verifyingOrdersCount, setVerifyingOrdersCount] = useState(0);

  const loadData = async (t: string) => {
    const headers = { Authorization: `Bearer ${t}` };
    const res = await fetch("/api/v1/licenses", { headers });
    if (res.status === 401) {
      localStorage.removeItem("zc_admin_token");
      onTokenChange("");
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
      onTokenChange("");
    }, IDLE_TIMEOUT_MS);
    const resetIdle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        localStorage.removeItem("zc_admin_token");
        onTokenChange("");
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
    return <StudioLoginForm onSuccess={(t) => onTokenChange(t)} />;
  }

  const activeCount = licenses.filter((l) => l.status === "ACTIVE").length;
  const totalRevenue = organizations.reduce((acc, o) => acc + Number(o.paid_revenue || 0), 0);
  const newQuotesCount = quotations.filter((q) => q.status === "NEW").length;

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <StudioSidebar
          activeTab={subTab}
          onSelectTab={setSubTab}
          verifyingOrdersCount={verifyingOrdersCount}
          newQuotationsCount={newQuotesCount}
          orgsCount={organizations.length}
          productsCount={products.length}
        />

        <div className="flex-1 min-w-0 w-full space-y-5">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900 pb-3">
            <h1 className="font-display text-xl sm:text-2xl font-black text-slate-950">
              {TAB_TITLES[subTab]}
            </h1>
            <span className="zc-neu-pill rounded-full px-3 py-1 font-mono-code text-[10px] font-bold text-slate-600 uppercase">
              Studio Control Plane
            </span>
          </div>

          {subTab === "orders" && (
            <div className="no-print grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Total Omzet Lunas", val: `Rp ${totalRevenue.toLocaleString("id-ID")}`, icon: Wallet, bg: "bg-emerald-300" },
                { label: "Lisensi Aktif", val: `${activeCount} / ${licenses.length}`, icon: CheckCircle2, bg: "bg-lime-300" },
                { label: "Institusi Klien", val: organizations.length || new Set(licenses.map((l) => l.org)).size, icon: Building2, bg: "bg-amber-300" },
                { label: "Katalog Produk", val: products.length, icon: Package, bg: "bg-cyan-300" },
              ].map((kpi, i) => (
                <div key={i} className="zc-neu-card rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-600">{kpi.label}</p>
                    <p className="font-display text-lg font-black text-slate-950 mt-0.5">{kpi.val}</p>
                  </div>
                  <div className={`${kpi.bg} border-2 border-slate-900 h-9 w-9 rounded-xl flex items-center justify-center text-slate-950`}>
                    <kpi.icon className="h-4 w-4" />
                  </div>
                </div>
              ))}
            </div>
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
            />
          )}
          {subTab === "products" && (
            <ProductCatalogTab token={token} products={products} onProductsUpdated={onProductsUpdated} />
          )}
          {subTab === "releases" && <ReleaseManagerTab token={token} products={products} />}
          {subTab === "settings" && <ConciergeSettingsTab token={token} />}
        </div>
      </div>
    </div>
  );
}
