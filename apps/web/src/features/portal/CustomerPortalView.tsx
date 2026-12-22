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
import { PortalOrderCard, ReleaseHubSection, type AppRelease, type DeviceSeat, type LicenseQuotaInfo } from "./PortalOrderCard";
import { PortalModals, type PortalOrder, type RenewalPlan } from "./PortalModals";
import { CustomerProfileTab } from "./CustomerProfileTab";
import type { ProductPlan } from "../../lib/types";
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
  const [quotas, setQuotas] = useState<LicenseQuotaInfo[]>([]);
  const [deviceSeats, setDeviceSeats] = useState<DeviceSeat[]>([]);
  const [allPlans, setAllPlans] = useState<ProductPlan[]>([]);
  const [loading, setLoading] = useState(false);

  const [renewTarget, setRenewTarget] = useState<PortalOrder | null>(null);
  const [selectedPlanCode, setSelectedPlanCode] = useState("");
  const [renewBusy, setRenewBusy] = useState(false);
  const [printOrder, setPrintOrder] = useState<PortalOrder | null>(null);

  useEffect(() => { if (!session) onRequireLogin(); }, [session, onRequireLogin]);

  useEffect(() => {
    fetch("/api/v1/plans").then((r) => r.json()).then((j) => j?.success && Array.isArray(j.data) && setAllPlans(j.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!session || products.length === 0) return;
    const intent = consumeCheckoutIntent();
    if (intent) {
      const target = products.find((p) => p.slug === intent.product_slug);
      if (target) window.location.assign(`/produk/${encodeURIComponent(target.slug)}`);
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
        setQuotas(json.data.license_quotas || []);
        setDeviceSeats(json.data.device_seats || []);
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
    <div className="min-h-screen zc-neu-bg">
      <header className="no-print sticky top-0 z-30 zc-neu-header">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="zc-neu-btn h-9 w-9 rounded-xl flex items-center justify-center font-mono-code text-xl font-black text-indigo-600">
              ;
            </div>
            <div>
              <span className="font-display font-extrabold text-sm sm:text-base text-slate-900 block leading-none">
                {session.user.org_name}
              </span>
              <span className="font-mono-code text-[10px] text-slate-500 block mt-0.5">
                Customer Workspace • {session.user.email}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onBackStore} className="zc-neu-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-indigo-600 cursor-pointer">
              <Store className="h-3.5 w-3.5 text-indigo-600" /> Beranda
            </button>
            <button type="button" onClick={() => loadDashboard(session)} className="zc-neu-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-indigo-600 cursor-pointer">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-indigo-600" : ""}`} /> Segarkan
            </button>
            <button type="button" onClick={() => { clearCustomerSession(); setSession(null); }} className="zc-neu-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer">
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-7">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <div className="zc-neu-inset inline-flex flex-wrap rounded-2xl p-1.5 text-xs font-bold gap-1">
            <button type="button" onClick={() => setTab("workspace")} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all cursor-pointer ${tab === "workspace" ? "zc-neu-btn-primary text-white" : "text-slate-600 hover:text-slate-900"}`}>
              <KeyRound className="h-3.5 w-3.5" /> Lisensi &amp; Pesanan ({orders.length})
            </button>
            <button type="button" onClick={() => setTab("catalog")} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all cursor-pointer ${tab === "catalog" ? "zc-neu-btn-primary text-white" : "text-slate-600 hover:text-slate-900"}`}>
              <ShoppingBag className="h-3.5 w-3.5" /> Tambah Lisensi Produk
            </button>
            <button type="button" onClick={() => setTab("profile")} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all cursor-pointer ${tab === "profile" ? "zc-neu-btn-primary text-white" : "text-slate-600 hover:text-slate-900"}`}>
              <Building2 className="h-3.5 w-3.5" /> Profil Instansi &amp; PIC
            </button>
          </div>
          <div className="bg-white border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] rounded-2xl px-4 py-2 flex items-center gap-3 text-xs text-slate-600">
            <span><strong className="text-emerald-700">{activeLicenseCount}</strong> Lisensi Aktif</span>
            <span className="text-slate-400">•</span>
            <span><strong className="text-slate-900">{orders.length}</strong> Total Transaksi</span>
          </div>
        </div>

        {tab === "workspace" && (
          <div className="space-y-6">
            <ReleaseHubSection releases={releases} />
            <div className="no-print space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Riwayat Pesanan, Bukti Transfer &amp; Lisensi ({orders.length})</h2>
              {orders.length === 0 ? (
                <div className="zc-neu-card zc-neu-stagger rounded-3xl p-8 text-center space-y-3">
                  <p className="text-sm text-slate-600">Belum ada transaksi pada akun ini.</p>
                  <button type="button" onClick={() => setTab("catalog")} className="zc-neu-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer">
                    <ShoppingBag className="h-3.5 w-3.5" /> Pilih Aplikasi Pertama Anda
                  </button>
                </div>
              ) : (
                orders.map((o, idx) => {
                  const q = quotas.find((item) => item.license_key === o.license_key);
                  const s = q ? deviceSeats.filter((seat) => seat.license_id === q.license_id) : [];
                  return (
                    <PortalOrderCard
                      key={o.id}
                      index={idx}
                      order={o}
                      token={session.token}
                      quota={q}
                      seats={s}
                      onReload={() => loadDashboard(session)}
                      onPrint={setPrintOrder}
                      onRenew={openRenewalModal}
                    />
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === "catalog" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {products.map((prod, idx) => {
              const prodPlans = allPlans.filter((pl) => pl.product_slug === prod.slug);
              return (
                <div key={prod.id} style={{ animationDelay: `${idx * 65}ms` }} className="zc-neu-card zc-neu-card-hover zc-neu-stagger rounded-3xl p-6 flex flex-col justify-between gap-4">
                  <div>
                    <span className="bg-white border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] inline-block rounded-full px-3 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">{prod.category}</span>
                    <h3 className="font-display text-xl font-extrabold text-slate-900 mt-2.5">{prod.name}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{prod.tagline}</p>
                  </div>
                    {prodPlans.length > 0 ? (
                  <button type="button" onClick={() => window.location.assign(`/produk/${encodeURIComponent(prod.slug)}`)} className="zc-neu-btn-primary zc-shimmer-btn w-full rounded-xl py-3 text-xs font-bold cursor-pointer">
                    Pesan Lisensi {prod.name} ({prodPlans.length} Paket)
                  </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full rounded-xl border-2 border-slate-300 bg-slate-100 py-2.5 text-xs font-bold text-slate-500 cursor-not-allowed"
                      >
                        Segera Hadir (Roadmap)
                      </button>
                    )}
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

    </div>
  );
}