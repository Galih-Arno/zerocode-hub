import { STUDIO_BANK_ACCOUNTS } from "../../lib/paymentAccounts";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Copy, CreditCard } from "lucide-react";
import { getCustomerSession } from "../../lib/customerSession";
import { PaymentProofForm } from "./PaymentProofForm";

interface OrderDetail {
  order_number: string;
  product_name: string;
  plan_name: string;
  total_amount: number;
  payment_method?: string;
  status: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function OrderPaymentPage({
  orderNumber,
  onOpenPortal,
  onRequireLogin,
}: {
  orderNumber: string;
  onOpenPortal: () => void;
  onRequireLogin: () => void;
}) {
  const session = getCustomerSession();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);

  const loadOrder = () => {
    if (!session) { setLoading(false); return; }
    setLoading(true);
    fetch(`/api/v1/portal/orders/by-number/${encodeURIComponent(orderNumber)}`, {
      headers: { Authorization: `Bearer ${session.token}` },
    })
      .then((r) => r.json())
      .then((j) => {
        if (j?.success && j.data) setOrder(j.data);
        else setErr(j?.error || "Pesanan tidak ditemukan.");
      })
      .catch(() => setErr("Gagal memuat detail pesanan."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadOrder(); }, [orderNumber]);

  const copyNum = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-sm font-semibold text-slate-700">Silakan masuk untuk melihat instruksi pembayaran pesanan {orderNumber}.</p>
        <button onClick={onRequireLogin} className="zc-neu-btn-primary rounded-full px-6 py-2.5 text-xs font-bold cursor-pointer">Masuk ke Akun</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-8 py-10 space-y-5">
      <button onClick={onOpenPortal} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 cursor-pointer">
        <ArrowLeft className="h-4 w-4" /> Buka Portal Pelanggan
      </button>

      <div className="rounded-3xl border-2 border-slate-950 bg-white p-6 sm:p-7 shadow-[4px_4px_0_#0f172a] space-y-5">
        {loading ? (
          <p className="text-xs text-slate-500">Memuat detail pesanan...</p>
        ) : err || !order ? (
          <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{err || "Pesanan tidak ditemukan."}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-950 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-200 border border-slate-950 px-3 py-0.5 text-[10px] font-black uppercase text-slate-950">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {order.status === "PENDING_PAYMENT" ? "MENUNGGU PEMBAYARAN" : order.status}
                </span>
                <h1 className="font-display text-2xl font-black text-slate-950 mt-2">{order.product_name}</h1>
                <p className="text-xs text-slate-600">{order.plan_name}</p>
              </div>
              <div className="text-right">
                <button onClick={() => copyNum(order.order_number)} className="font-mono-code text-xs font-bold text-indigo-700 inline-flex items-center gap-1 cursor-pointer">
                  {order.order_number} <Copy className="h-3.5 w-3.5" />
                </button>
                {copied && <span className="block text-[10px] text-emerald-700 font-bold">Disalin!</span>}
                <p className="font-display text-2xl font-black text-indigo-700 mt-1">{fmtRp(order.total_amount)}</p>
              </div>
            </div>

            {order.payment_method === "QRIS_INSTANT" ? (
              <div className="rounded-2xl bg-cyan-50 border border-cyan-300 p-4 text-xs text-slate-700 space-y-1.5">
                <p className="font-bold text-slate-950 flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-cyan-700" /> Pembayaran QRIS / Virtual Account (Segera Hadir)
                </p>
                <p>Mode QRIS otomatis belum terhubung ke payment gateway. Sementara gunakan transfer manual ke rekening resmi di bawah ini lalu unggah bukti bayar:</p>
                <p>{STUDIO_BANK_ACCOUNTS.BCA.label}: <strong className="font-mono-code">{STUDIO_BANK_ACCOUNTS.BCA.number}</strong> • {STUDIO_BANK_ACCOUNTS.BRI.label}: <strong className="font-mono-code">{STUDIO_BANK_ACCOUNTS.BRI.number}</strong></p>
              </div>
            ) : (
              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 text-xs text-slate-700 space-y-1">
                <p className="font-bold text-slate-950 flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-indigo-600" /> Rekening Resmi a.n. ZEROCODE Software Studio:
                </p>
                <p>{STUDIO_BANK_ACCOUNTS.BCA.label}: <strong className="font-mono-code">{STUDIO_BANK_ACCOUNTS.BCA.number}</strong> • {STUDIO_BANK_ACCOUNTS.BRI.label}: <strong className="font-mono-code">{STUDIO_BANK_ACCOUNTS.BRI.number}</strong></p>
              </div>
            )}

            {order.status === "PENDING_PAYMENT" || order.status === "REJECTED" ? (
              <PaymentProofForm orderNumber={order.order_number} token={session.token} onSuccess={loadOrder} />
            ) : (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 space-y-3">
                <p className="font-semibold">Bukti transfer sudah tercatat. Tim kami memverifikasi transaksi dan mengaktifkan lisensi Anda.</p>
                <button onClick={onOpenPortal} className="zc-neu-btn-primary w-full rounded-xl py-2.5 text-xs font-bold cursor-pointer">
                  Pantau Status di Portal Pelanggan →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
