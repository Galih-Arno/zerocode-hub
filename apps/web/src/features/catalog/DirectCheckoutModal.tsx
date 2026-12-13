import { useEffect, useState } from "react";
import { ArrowRight, Check, CheckCircle2, Copy, CreditCard, LogOut, ShoppingBag, Tag, UserPlus, X } from "lucide-react";
import { readApiError } from "../../lib/api";
import { clearCustomerSession, getCustomerSession, saveCheckoutIntent, type CustomerSession } from "../../lib/customerSession";
import { PaymentProofForm } from "../portal/PaymentProofForm";
import type { Product } from "./CatalogView";

export interface ProductPlan {
  id: string;
  product_id: string;
  product_slug: string;
  product_name: string;
  plan_code: string;
  name: string;
  billing_cycle: string;
  price_idr: number;
  max_quota?: number;
  features?: string[];
  is_popular?: boolean;
}

interface Props {
  product: Product | null;
  plans: ProductPlan[];
  initialPlanCode?: string;
  onClose: () => void;
  onOpenPortal: (email?: string, code?: string) => void;
  onRequireAuth?: (mode: "login" | "register", productSlug: string, planCode: string) => void;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function DirectCheckoutModal({ product, plans, initialPlanCode, onClose, onOpenPortal, onRequireAuth }: Props) {
  const [session, setSession] = useState<CustomerSession | null>(() => getCustomerSession());
  const [selectedPlanCode, setSelectedPlanCode] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [picName, setPicName] = useState("");
  const [picPhone, setPicPhone] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER_BANK");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [orderResult, setOrderResult] = useState<{ order_number: string; subtotal: number; discount: number; total_amount: number } | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const cur = getCustomerSession();
    setSession(cur);
    if (cur) {
      setCustomerName(cur.user.org_name || "");
      setPicName(cur.user.full_name && cur.user.full_name !== cur.user.org_name ? cur.user.full_name : "");
      setPicPhone(cur.user.phone && cur.user.phone !== "-" ? cur.user.phone : "");
    }
    if (plans.length > 0) {
      const matched = initialPlanCode ? plans.find((p) => p.plan_code === initialPlanCode) : null;
      const def = matched || plans.find((p) => p.is_popular) || plans[0];
      setSelectedPlanCode(def.plan_code);
    }
    setOrderResult(null);
    setConfirmed(false);
    setErr("");
  }, [product, plans, initialPlanCode]);

  if (!product) return null;
  const activePlan = plans.find((p) => p.plan_code === selectedPlanCode) || plans[0];

  const proceedToAuth = (mode: "login" | "register") => {
    const planCode = activePlan?.plan_code || "";
    saveCheckoutIntent({ product_slug: product.slug, plan_code: planCode });
    onClose();
    if (onRequireAuth) onRequireAuth(mode, product.slug, planCode);
    else window.location.href = `/${mode === "register" ? "daftar" : "masuk"}?product=${encodeURIComponent(product.slug)}&plan=${encodeURIComponent(planCode)}`;
  };

  const submitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlan || !session) return;
    setLoading(true);
    setErr("");
    try {
      const res = await fetch("/api/v1/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ plan_code: activePlan.plan_code, customer_name: customerName.trim(), pic_name: picName.trim(), pic_phone: picPhone.trim(), promo_code: promoCode.trim(), payment_method: paymentMethod }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        if (res.status === 401) { clearCustomerSession(); setSession(null); }
        throw new Error(await readApiError(res, "Gagal membuat pesanan"));
      }
      setOrderResult(json.data);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-start justify-center p-4 sm:p-6 pt-10 pb-12 overflow-y-auto">
      <div className="zc-neu-card zc-neu-stagger rounded-[2rem] w-full max-w-2xl p-6 sm:p-8 relative my-auto">
        <button onClick={onClose} className="zc-neu-btn absolute top-5 right-5 p-2 rounded-full text-slate-600 cursor-pointer">
          <X className="h-4 w-4" />
        </button>

        {!orderResult ? (
          <>
            <div className="zc-neu-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-extrabold mb-2">
              <ShoppingBag className="h-3.5 w-3.5" /> PEMESANAN LISENSI RESMI
            </div>
            <h3 className="font-display text-2xl font-extrabold text-slate-900">{product.name}</h3>
            <p className="text-xs text-slate-600 mt-0.5">{product.tagline}</p>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 mb-2">1. Pilih Paket Lisensi</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {plans.map((pl) => {
                  const selected = activePlan?.plan_code === pl.plan_code;
                  return (
                    <button
                      type="button"
                      key={pl.plan_code}
                      onClick={() => setSelectedPlanCode(pl.plan_code)}
                      className={`text-left rounded-2xl p-3.5 transition-all cursor-pointer border-2 border-slate-900 ${
                        selected ? "bg-lime-200 shadow-[4px_4px_0_#0f172a] -translate-y-0.5" : "bg-white hover:bg-amber-50 shadow-[2px_2px_0_#0f172a]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-slate-900 leading-snug">{pl.name}</span>
                        {selected && <Check className="h-4 w-4 text-indigo-600 shrink-0" />}
                      </div>
                      <p className="font-display text-base font-extrabold text-indigo-700 mt-1.5">{fmtRp(pl.price_idr)}</p>
                      <span className="block font-mono-code text-[10px] text-slate-500 mt-0.5">
                        {pl.billing_cycle === "ONE_TIME" ? "Sekali bayar selamanya" : pl.billing_cycle === "MONTHLY" ? "Per bulan" : "Per 12 bulan"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {!session ? (
              <div className="mt-5 border-t border-slate-300/60 pt-5 space-y-3.5">
                <div className="zc-neu-inset rounded-2xl p-4 text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-900">Akun Pelanggan Diperlukan untuk Penerbitan Lisensi</p>
                  <p>Daftarkan instansi atau masuk ke akun Anda agar serial key, faktur A4, dan installer otomatis terikat pada portal pelanggan.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => proceedToAuth("register")} className="zc-neu-btn-primary inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 px-4 text-xs font-bold cursor-pointer">
                    <UserPlus className="h-4 w-4" /> Buat Akun &amp; Lanjutkan <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => proceedToAuth("login")} className="zc-neu-btn inline-flex items-center justify-center gap-2 rounded-2xl text-slate-900 py-3.5 px-4 text-xs font-bold cursor-pointer">
                    Sudah Punya Akun? Masuk
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitCheckout} className="mt-5 space-y-3.5 border-t border-slate-300/60 pt-4">
                <div className="bg-emerald-100 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-emerald-900">Akun Aktif: <strong>{session.user.org_name}</strong> ({session.user.email})</span>
                  <button type="button" onClick={() => { clearCustomerSession(); setSession(null); }} className="inline-flex items-center gap-1 font-bold text-rose-600 hover:underline cursor-pointer">
                    <LogOut className="h-3.5 w-3.5" /> Ganti Akun
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Instansi / Usaha *</label>
                    <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Penanggung Jawab *</label>
                    <input required value={picName} onChange={(e) => setPicName(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp *</label>
                    <input required value={picPhone} onChange={(e) => setPicPhone(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Metode Pembayaran</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-sm">
                      <option value="TRANSFER_BANK">Transfer Bank (BCA / BRI / Mandiri)</option>
                      <option value="QRIS_INSTANT">QRIS / Virtual Account</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5 text-indigo-600" /> Kode Promo
                    </label>
                    <input value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="Kode promo (opsional)" className="zc-neu-inset w-full rounded-xl px-3 py-2 text-sm font-mono-code uppercase" />
                  </div>
                </div>
                {err && <p className="zc-neu-inset text-xs font-semibold text-rose-700 rounded-xl px-3 py-2">{err}</p>}
                {activePlan && (
                  <button disabled={loading} type="submit" className="zc-neu-btn-primary zc-shimmer-btn w-full rounded-2xl font-bold py-3 text-sm cursor-pointer">
                    {loading ? "Memproses Pesanan..." : `Buat Pesanan — ${activePlan.name} (${fmtRp(activePlan.price_idr)})`}
                  </button>
                )}
              </form>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="bg-white border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] inline-flex items-center gap-2 rounded-full text-emerald-700 px-3 py-1 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4" /> PESANAN BERHASIL DIBUAT
            </div>
            <div className="zc-neu-inset rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Nomor Pesanan</span>
                <button type="button" onClick={() => navigator.clipboard.writeText(orderResult.order_number)} className="font-mono-code font-bold text-sm text-indigo-700 flex items-center gap-1.5 cursor-pointer">
                  {orderResult.order_number} <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="border-t border-slate-300/60 pt-2 flex items-center justify-between font-bold text-base text-slate-900">
                <span>Total Tagihan Transfer</span>
                <span className="text-indigo-700">{fmtRp(orderResult.total_amount)}</span>
              </div>
            </div>
            <div className="zc-neu-inset rounded-2xl p-3.5 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-slate-900 flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-indigo-600" /> Rekening Pembayaran Resmi:</p>
              <p>Bank BCA: <span className="font-mono-code font-bold">8890-1122-3344</span> • Bank BRI: <span className="font-mono-code font-bold">0021-01-009988-50-1</span></p>
            </div>
            {!confirmed && session ? (
              <PaymentProofForm orderNumber={orderResult.order_number} token={session.token} onSuccess={() => setConfirmed(true)} />
            ) : (
              <div className="zc-neu-inset rounded-2xl p-4 text-xs text-emerald-900 space-y-3">
                <p className="font-semibold">Bukti pembayaran diterima. Tim kami akan memverifikasi transaksi dan mengaktifkan lisensi beserta paket installer di portal Anda.</p>
                <button type="button" onClick={() => { onClose(); onOpenPortal(session?.user.email || "", orderResult.order_number); }} className="zc-neu-btn-primary w-full rounded-xl font-bold py-2.5 text-xs cursor-pointer">
                  Buka Portal Pelanggan &amp; Pantau Status →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
