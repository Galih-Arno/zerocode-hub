import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, LogOut, ShieldCheck, Tag, UserPlus, X } from "lucide-react";
import { readApiError } from "../../lib/api";
import { clearCustomerSession, getCustomerSession, saveCheckoutIntent, type CustomerSession } from "../../lib/customerSession";
import { FALLBACK_PLANS } from "../../lib/fallbackProducts";
import type { Product } from "./CatalogView";
import type { ProductPlan } from "../../lib/types";
import { AddonConfigurator, useProductAddons } from "./AddonConfigurator";

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

interface Props {
  slug: string;
  search: string;
  products: Product[];
  onBack: () => void;
  onNavigate: (to: string) => void;
  onRequireAuth: (mode: "login" | "register", productSlug: string, planCode: string, returnUrl: string) => void;
  mode?: "public" | "portal";
  onOrderCreated?: (orderNumber: string) => void;
}

export function ProductDetailPage({ slug, search, products, onBack, onNavigate, onRequireAuth, mode = "public", onOrderCreated }: Props) {
  const product = products.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) || null;
  const [plans, setPlans] = useState<ProductPlan[]>(FALLBACK_PLANS);
  const { subCategories, addons, loading: addonsLoading } = useProductAddons(product?.slug ?? null);
  const [session, setSession] = useState<CustomerSession | null>(() => getCustomerSession());

  const initParams = new URLSearchParams(search);
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">(
    initParams.get("billing") === "monthly" ? "MONTHLY" : "YEARLY"
  );
  const [selectedCategory, setSelectedCategory] = useState(initParams.get("kategori") || "");
  const [selectedModules, setSelectedModules] = useState<string[]>(() => {
    const raw = initParams.get("modules") || "";
    return raw ? raw.split(",").map((m) => m.trim().toLowerCase()).filter(Boolean) : [];
  });

  const [customerName, setCustomerName] = useState(session?.user.org_name || "");
  const [picName, setPicName] = useState(session?.user.full_name && session.user.full_name !== session.user.org_name ? session.user.full_name : "");
  const [picPhone, setPicPhone] = useState(session?.user.phone && session.user.phone !== "-" ? session.user.phone : "");
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER_BANK");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/v1/plans")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { if (j?.success && Array.isArray(j.data)) setPlans(j.data); })
      .catch((err) => console.warn("[ProductDetailPage] fetch fallback:", err));
  }, []);

  const activeCat = selectedCategory || subCategories[0]?.code || "all";

  useEffect(() => {
    if (!product) return;
    const qs = new URLSearchParams();
    if (activeCat && activeCat !== "all") qs.set("kategori", activeCat);
    qs.set("billing", cycle === "MONTHLY" ? "monthly" : "yearly");
    if (selectedModules.length > 0) qs.set("modules", selectedModules.join(","));
    if (mode === "public") window.history.replaceState({}, "", `/produk/${encodeURIComponent(product.slug)}?${qs.toString()}`);
  }, [product, activeCat, cycle, selectedModules]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-black text-slate-950">Produk tidak ditemukan</h1>
        <button type="button" onClick={onBack} className="zc-neu-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold cursor-pointer">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Katalog
        </button>
      </div>
    );
  }

  const productPlans = plans.filter((pl) => pl.product_slug.toLowerCase() === product.slug.toLowerCase());
  const activePlan = productPlans.find((pl) => pl.billing_cycle === cycle) || productPlans[0];
  const toggleModule = (code: string) =>
    setSelectedModules((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  const pickedAddons = addons.filter((a) => selectedModules.includes(a.code));
  const addonsTotal = pickedAddons.reduce((sum, a) => sum + (cycle === "MONTHLY" ? a.price_monthly_idr : a.price_yearly_idr), 0);
  const currentUrl = "/portal";

  const goAuth = (mode: "login" | "register") => {
    if (activePlan) saveCheckoutIntent({ product_slug: product.slug, plan_code: activePlan.plan_code });
    onRequireAuth(mode, product.slug, activePlan?.plan_code || "", currentUrl);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !activePlan) return;
    if (addons.length > 0 && selectedModules.length === 0) {
      setErr("Pilih minimal 1 modul à la carte sebelum membuat pesanan.");
      return;
    }
    setSubmitting(true);
    setErr("");
    try {
      const res = await fetch("/api/v1/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({
          plan_code: activePlan.plan_code,
          customer_name: customerName.trim(),
          pic_name: picName.trim(),
          pic_phone: picPhone.trim(),
          promo_code: promoCode.trim(),
          payment_method: paymentMethod,
          selected_category: activeCat,
          selected_modules: selectedModules,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        if (res.status === 401) { clearCustomerSession(); setSession(null); }
        throw new Error(await readApiError(res, "Gagal membuat pesanan"));
      }
      if (onOrderCreated) { onOrderCreated(json.data.order_number); } else { onNavigate(`/pesanan/${encodeURIComponent(json.data.order_number)}`); }
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10 space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 cursor-pointer">
        <ArrowLeft className="h-4 w-4" /> {mode === "portal" ? "Kembali ke Daftar Produk Portal" : "Kembali ke Katalog"}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-3xl border-2 border-slate-950 bg-white p-6 shadow-[4px_4px_0_#0f172a] space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-950 bg-lime-300 px-3 py-0.5 font-mono-code text-[10px] font-black uppercase text-slate-950">
              <Layers className="h-3 w-3" /> {product.category}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-slate-950">{product.name}</h1>
            <p className="text-sm font-semibold text-indigo-700">{product.tagline}</p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{product.description}</p>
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
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl border-2 border-slate-950 bg-white p-5 shadow-[4px_4px_0_#0f172a] space-y-4">
          <div className="border-b-2 border-slate-950 pb-3 flex items-center justify-between">
            <span className="font-display text-base font-black text-slate-950">Ringkasan Lisensi</span>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-indigo-800">
              {cycle === "MONTHLY" ? "BULANAN" : "TAHUNAN"}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Platform Dasar {product.name}</span>
              <span className="font-bold text-emerald-700">Rp 0</span>
            </div>
            {pickedAddons.length > 0 ? pickedAddons.map((a) => (
              <div key={a.code} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5">
                <span className="font-semibold text-slate-900 truncate">{a.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-code font-bold text-indigo-700">
                    {fmtRp(cycle === "MONTHLY" ? a.price_monthly_idr : a.price_yearly_idr)}
                  </span>
                  <button type="button" onClick={() => toggleModule(a.code)} className="text-slate-400 hover:text-rose-600 cursor-pointer" aria-label={`Hapus ${a.name}`}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )) : (
              <p className="text-[11px] text-slate-500 rounded-xl border border-dashed border-slate-300 p-3 text-center">
                Belum ada modul dipilih. Centang modul di sebelah kiri untuk mulai menghitung biaya.
              </p>
            )}
          </div>

          <div className="border-t-2 border-slate-950 pt-3 flex items-baseline justify-between">
            <span className="text-xs font-bold text-slate-600">Estimasi Total</span>
            <span className="font-display text-2xl font-black text-indigo-700">
              {addons.length > 0 ? fmtRp(addonsTotal) : fmtRp(activePlan?.price_idr || 0)}
              <span className="text-xs font-semibold text-slate-500"> / {cycle === "MONTHLY" ? "bln" : "thn"}</span>
            </span>
          </div>

          {!session ? (
            <div className="space-y-2 pt-1">
              <button type="button" onClick={() => goAuth("register")} className="zc-neu-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold cursor-pointer">
                <UserPlus className="h-4 w-4" /> Daftar &amp; Lanjut Checkout <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => goAuth("login")} className="zc-neu-btn w-full rounded-2xl py-2.5 text-xs font-bold text-slate-900 cursor-pointer">
                Sudah Punya Akun? Masuk
              </button>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Instansi / Usaha *</label>
                <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Nama instansi atau usaha" className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Penanggung Jawab *</label>
                <input required value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Nama lengkap PIC" className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nomor WhatsApp *</label>
                <input required value={picPhone} onChange={(e) => setPicPhone(e.target.value)} placeholder="08xxxxxxxxxx" className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Metode Pembayaran</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs">
                  <option value="TRANSFER_BANK">Transfer Bank (BCA / BRI / Mandiri)</option>
                  <option value="QRIS_INSTANT" disabled>QRIS / Virtual Account (Segera Hadir)</option>
                </select>
              </div>
              <div className="relative">
                <Tag className="h-3.5 w-3.5 text-indigo-600 absolute left-3 top-2.5" />
                <input value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="Kode promo (opsional)" className="zc-neu-inset w-full rounded-xl pl-8 pr-3 py-2 text-xs font-mono-code uppercase" />
              </div>
              {err && <p className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{err}</p>}
              <button disabled={submitting || (addons.length > 0 && selectedModules.length === 0)} type="submit" className="zc-neu-btn-primary w-full rounded-2xl py-3 text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? "Memproses Pesanan..." : `Buat Pesanan • ${fmtRp(addons.length > 0 ? addonsTotal : activePlan?.price_idr || 0)}`}
              </button>
            </form>
          )}

          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>Total akhir diverifikasi ulang otomatis di server.</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
