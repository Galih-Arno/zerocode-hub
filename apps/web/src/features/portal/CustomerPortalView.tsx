import { useEffect, useState } from "react";
import { Building2, KeyRound, LogOut, RefreshCw, ShoppingBag, Store } from "lucide-react";
import { readApiError } from "../../lib/api";
import {
  clearCustomerSession,
  consumeCheckoutIntent,
  getCustomerSession,
  saveCustomerSession,
  type CustomerSession,
} from "../../lib/customerSession";
import { PortalOrderCard, ReleaseHubSection, type AppRelease } from "./PortalOrderCard";
import { PortalModals, type PortalOrder, type RenewalPlan } from "./PortalModals";
import { CustomerProfileTab } from "./CustomerProfileTab";
import { DirectCheckoutModal, type ProductPlan } from "../catalog/DirectCheckoutModal";
import type { Product } from "../catalog/CatalogView";

interface Props {
  products: Product[];
  onBackStore: () => void;
  onRequireLogin: () => void;
}

export function CustomerPortalView({ products, onBackStore, onRequireLogin }: Props) {
  const [session, setSession] = useState<CustomerSession | null>(() => getCustomerSession());
  const [tab, setTab] = useState<"workspace" | "catalog" | "profile">("workspace");
  const [orders, setOrders] = useState<PortalOrder[]>([]);
  const [releases, setReleases] = useState<AppRelease[]>([]);
  const [allPlans, setAllPlans] = useState<ProductPlan[]>([]);
  const [loading, setLoading] = useState(false);

  const [renewTarget, setRenewTarget] = useState<PortalOrder | null>(null);
  const [selectedPlanCode, setSelectedPlanCode] = useState("");
  const [renewBusy, setRenewBusy] = useState(false);
  const [printOrder, setPrintOrder] = useState<PortalOrder | null>(null);
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!session) onRequireLogin();
  }, [session, onRequireLogin]);

  useEffect(() => {
    fetch("/api/v1/plans")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (j?.success && Array.isArray(j.data)) setAllPlans(j.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!session || products.length === 0) return;
    const intent = consumeCheckoutIntent();
    if (intent) {
      const target = products.find((p) => p.slug === intent.product_slug);
      if (target) setCheckoutProduct(target);
    }
  }, [session, products]);

  const loadDashboard = async (activeSession: CustomerSession) => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/customer/dashboard", {
        headers: { Authorization: `Bearer ${activeSession.token}` },
      });
      if (res.status === 401) {
        clearCustomerSession();
        setSession(null);
        return;
      }
      const json = await res.json();
      if (json.success && json.data) {
        setOrders(json.data.orders || []);
        setReleases(json.data.releases || []);
        if (json.data.profile) {
          const synced: CustomerSession = { token: activeSession.token, user: json.data.profile };
          saveCustomerSession(synced);
          setSession(synced);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) loadDashboard(session);
  }, []);

  if (!session) return null;

  const renewalPlans: RenewalPlan[] = allPlans.filter(
    (p) => p.billing_cycle === "MONTHLY" || p.billing_cycle === "YEARLY"
  );
  const activeLicenseCount = orders.filter((o) => o.status === "COMPLETED" && o.license_key).length;

  const openRenewalModal = (o: PortalOrder) => {
    const matching = renewalPlans.filter((p) => p.product_slug === o.product_slug);
    setRenewTarget(o);
    setSelectedPlanCode(matching[0]?.plan_code || "");
  };

  const handleSubmitRenewal = async () => {
    if (!renewTarget?.license_key || !selectedPlanCode) return;
    setRenewBusy(true);
    try {
      const res = await fetch("/api/v1/portal/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ license_key: renewTarget.license_key, plan_code: selectedPlanCode }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        alert(await readApiError(res, "Gagal membuat order perpanjangan"));
        return;
      }
      setRenewTarget(null);
      await loadDashboard(session);
    } finally {
      setRenewBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono-code text-2xl font-black text-indigo-600">;</span>
            <div className="border-l border-slate-200 pl-3">
              <span className="font-display font-extrabold text-sm sm:text-base text-slate-950 block leading-none">
                {session.user.org_name}
              </span>
              <span className="font-mono-code text-[10px] text-slate-500 block mt-0.5">
                Customer Workspace • {session.user.email}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onBackStore} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer">
              <Store className="h-3.5 w-3.5 text-indigo-600" /> Beranda
            </button>
            <button type="button" onClick={() => loadDashboard(session)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Segarkan
            </button>
            <button type="button" onClick={() => { clearCustomerSession(); setSession(null); }} className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 px-3 py-2 text-xs font-bold text-rose-700 cursor-pointer">
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl bg-white border border-slate-200 p-1 text-xs font-bold shadow-2xs">
            <button type="button" onClick={() => setTab("workspace")} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl cursor-pointer ${tab === "workspace" ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"}`}>
              <KeyRound className="h-3.5 w-3.5" /> Lisensi &amp; Pesanan ({orders.length})
            </button>
            <button type="button" onClick={() => setTab("catalog")} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl cursor-pointer ${tab === "catalog" ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"}`}>
              <ShoppingBag className="h-3.5 w-3.5" /> Tambah Lisensi Produk
            </button>
            <button type="button" onClick={() => setTab("profile")} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl cursor-pointer ${tab === "profile" ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"}`}>
              <Building2 className="h-3.5 w-3.5" /> Profil Instansi &amp; PIC
            </button>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span><strong className="text-emerald-700">{activeLicenseCount}</strong> Lisensi Aktif</span>
            <span>•</span>
            <span><strong>{orders.length}</strong> Total Transaksi</span>
          </div>
        </div>

        {tab === "workspace" && (
          <div className="space-y-6">
            <ReleaseHubSection releases={releases} />
            <div className="no-print space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-950">Riwayat Pesanan, Bukti Transfer &amp; Lisensi ({orders.length})</h2>
              {orders.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-3">
                  <p className="text-sm text-slate-500">Belum ada transaksi pada akun ini.</p>
                  <button type="button" onClick={() => setTab("catalog")} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-xs font-bold cursor-pointer">
                    <ShoppingBag className="h-3.5 w-3.5" /> Pilih Aplikasi Pertama Anda
                  </button>
                </div>
              ) : (
                orders.map((o) => (
                  <PortalOrderCard
                    key={o.id}
                    order={o}
                    token={session.token}
                    onReload={() => loadDashboard(session)}
                    onPrint={setPrintOrder}
                    onRenew={openRenewalModal}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {tab === "catalog" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((prod) => {
              const prodPlans = allPlans.filter((pl) => pl.product_slug === prod.slug);
              return (
                <div key={prod.id} className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 shadow-2xs">
                  <div>
                    <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">{prod.category}</span>
                    <h3 className="font-display text-xl font-extrabold text-slate-950 mt-1">{prod.name}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{prod.tagline}</p>
                  </div>
                  <button type="button" onClick={() => setCheckoutProduct(prod)} className="w-full rounded-xl bg-slate-950 hover:bg-indigo-600 text-white py-3 text-xs font-bold cursor-pointer">
                    Pesan Lisensi {prod.name} ({prodPlans.length} Paket)
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === "profile" && <CustomerProfileTab session={session} onUpdated={setSession} />}
      </main>

      <PortalModals
        renewTarget={renewTarget}
        onCloseRenew={() => setRenewTarget(null)}
        plans={renewalPlans}
        selectedPlanCode={selectedPlanCode}
        onSelectPlanCode={setSelectedPlanCode}
        renewBusy={renewBusy}
        onSubmitRenewal={handleSubmitRenewal}
        printOrder={printOrder}
        onClosePrint={() => setPrintOrder(null)}
      />

      <DirectCheckoutModal
        product={checkoutProduct}
        plans={checkoutProduct ? allPlans.filter((pl) => pl.product_slug === checkoutProduct.slug) : []}
        onClose={() => { setCheckoutProduct(null); loadDashboard(session); }}
        onOpenPortal={() => { setCheckoutProduct(null); setTab("workspace"); loadDashboard(session); }}
      />
    </div>
  );
}
