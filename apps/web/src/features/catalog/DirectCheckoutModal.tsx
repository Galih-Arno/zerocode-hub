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
    if (onRequireAuth) {
      onRequireAuth(mode, product.slug, planCode);
    } else {
      window.location.href = `/${mode === "register" ? "daftar" : "masuk"}?product=${encodeURIComponent(product.slug)}&plan=${encodeURIComponent(planCode)}`;
    }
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
        body: JSON.stringify({
          plan_code: activePlan.plan_code,
          customer_name: customerName.trim(),
          pic_name: picName.trim(),
          pic_phone: picPhone.trim(),
          promo_code: promoCode.trim(),
          payment_method: paymentMethod,
        }),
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
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center p-4 sm:p-6 pt-10 pb-12 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 shadow-2xl relative my-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
          <X className="h-5 w-5" />
        </button>

        {!orderResult ? (
          <>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 text-indigo-700 px-3 py-1 text-xs font-semibold mb-2">
              <ShoppingBag className="h-3.5 w-3.5" /> PEMESANAN LISENSI RESMI
            </div>
            <h3 className="font-display text-2xl font-extrabold text-slate-950">{product.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{product.tagline}</p>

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
                      className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                        selected ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20" : "border-slate-200 bg-white hover:border-indigo-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-slate-950 leading-snug">{pl.name}</span>
                        {selected && <Check className="h-4 w-4 text-indigo-600 shrink-0" />}
                      </div>
                      <p className="font-display text-base font-extrabold text-indigo-700 mt-1.5">{fmtRp(pl.price_idr)}</p>
                      <span className="block font-mono-code text-[10px] text-slate-400 mt-0.5">
                        {pl.billing_cycle === "ONE_TIME" ? "Sekali bayar selamanya" : pl.billing_cycle === "MONTHLY" ? "Per bulan" : "Per 12 bulan"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {!session ? (
              <div className="mt-5 border-t border-slate-100 pt-5 space-y-3.5">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-950">Akun Pelanggan Diperlukan untuk Penerbitan Lisensi</p>
                  <p>Daftarkan instansi atau masuk ke akun Anda agar serial key, faktur A4, dan installer otomatis terikat pada portal pelanggan.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => proceedToAuth("register")} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-4 text-xs font-bold cursor-pointer">
                    <UserPlus className="h-4 w-4" /> Buat Akun &amp; Lanjutkan <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => proceedToAuth("login")} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 py-3.5 px-4 text-xs font-bold cursor-pointer">
                    Sudah Punya Akun? Masuk
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitCheckout} className="mt-5 space-y-3.5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-emerald-900">
                    Akun Aktif: <strong>{session.user.org_name}</strong> ({session.user.email})
                  </span>
                  <button type="button" onClick={() => { clearCustomerSession(); setSession(null); }} className="inline-flex items-center gap-1 font-bold text-rose-600 hover:underline cursor-pointer">
                    <LogOut className="h-3.5 w-3.5" /> Ganti Akun
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Instansi / Usaha *</label>
                    <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Masukkan nama instansi" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Penanggung Jawab *</label>
                    <input required value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Masukkan nama lengkap" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp *</label>
                    <input required value={picPhone} onChange={(e) => setPicPhone(e.target.value)} placeholder="Masukkan nomor WhatsApp" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Metode Pembayaran</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
                      <option value="TRANSFER_BANK">Transfer Bank (BCA / BRI / Mandiri)</option>
                      <option value="QRIS_INSTANT">QRIS / Virtual Account</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5 text-indigo-600" /> Kode Promo
                    </label>
                    <input value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="Kode promo (opsional)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono-code uppercase" />
                  </div>
                </div>
                {err && <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{err}</p>}
                {activePlan && (
                  <button disabled={loading} type="submit" className="w-full rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white font-semibold py-3 text-sm transition-colors cursor-pointer">
                    {loading ? "Memproses Pesanan..." : `Buat Pesanan — ${activePlan.name} (${fmtRp(activePlan.price_idr)})`}
                  </button>
                )}
              </form>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4" /> PESANAN BERHASIL DIBUAT
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Nomor Pesanan</span>
                <button type="button" onClick={() => navigator.clipboard.writeText(orderResult.order_number)} className="font-mono-code font-bold text-sm text-indigo-700 flex items-center gap-1.5">
                  {orderResult.order_number} <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="border-t border-slate-200 pt-2 flex items-center justify-between font-bold text-base text-slate-950">
                <span>Total Tagihan Transfer</span>
                <span className="text-indigo-700">{fmtRp(orderResult.total_amount)}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-slate-900 flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-indigo-600" /> Rekening Pembayaran Resmi:</p>
              <p>Bank BCA: <span className="font-mono-code font-bold">8890-1122-3344</span> • Bank BRI: <span className="font-mono-code font-bold">0021-01-009988-50-1</span></p>
            </div>
            {!confirmed && session ? (
              <PaymentProofForm orderNumber={orderResult.order_number} token={session.token} onSuccess={() => setConfirmed(true)} />
            ) : (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 space-y-3">
                <p className="font-semibold">Bukti pembayaran diterima. Tim kami akan memverifikasi transaksi dan mengaktifkan lisensi beserta paket installer di portal Anda.</p>
                <button type="button" onClick={() => { onClose(); onOpenPortal(session?.user.email || "", orderResult.order_number); }} className="w-full rounded-xl bg-slate-950 text-white font-semibold py-2.5 text-xs cursor-pointer">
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
