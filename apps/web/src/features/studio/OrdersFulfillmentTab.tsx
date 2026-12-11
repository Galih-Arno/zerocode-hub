import { useEffect, useState } from "react";
import { CheckCircle2, ShoppingCart, Sparkles } from "lucide-react";

interface AdminOrder {
  id: string;
  order_number: string;
  customer_name: string;
  pic_name: string;
  pic_phone: string;
  pic_email: string;
  product_name: string;
  plan_name: string;
  total_amount: number;
  payment_proof_note?: string;
  status: string;
  invoice_number?: string;
  license_key?: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function OrdersFulfillmentTab({ token, onApproved }: { token: string; onApproved: () => void }) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = () => {
    fetch("/api/v1/admin/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((j) => { if (j.success) setOrders(j.data); })
      .catch(() => {});
  };

  useEffect(() => { loadOrders(); }, [token]);

  const handleApprove = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/admin/orders/${id}/approve`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        loadOrders();
        onApproved();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-slate-950 flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-indigo-600" /> Pesanan Checkout Langsung &amp; Verifikasi Pembayaran
        </h3>
        <span className="text-xs text-slate-500">{orders.length} transaksi tercatat</span>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada transaksi checkout langsung dari etalase publik.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {orders.map((o) => (
            <div key={o.id} className="rounded-3xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">{o.order_number}</span>
                  <span className="font-bold text-slate-950 text-sm">{o.customer_name}</span>
                  <span className="text-xs text-slate-500">• {o.product_name} ({o.plan_name})</span>
                </div>
                <p className="text-xs text-slate-600">
                  PIC: <span className="font-semibold">{o.pic_name}</span> ({o.pic_email} • {o.pic_phone})
                </p>
                {o.payment_proof_note && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 inline-block mt-1">
                    Bukti Transfer: <span className="font-semibold">{o.payment_proof_note}</span>
                  </p>
                )}
                {o.license_key && (
                  <p className="text-xs font-mono-code text-emerald-700 font-semibold mt-1">
                    ✓ Invoice: {o.invoice_number} | Lisensi: {o.license_key}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right">
                  <span className="block text-[11px] text-slate-400">Nominal Bersih</span>
                  <span className="font-display font-extrabold text-base text-slate-950">{fmtRp(o.total_amount)}</span>
                </div>

                {o.status === "COMPLETED" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2.5 text-xs font-bold">
                    <CheckCircle2 className="h-4 w-4" /> Lunas &amp; Aktif
                  </span>
                ) : (
                  <button
                    disabled={busyId === o.id}
                    onClick={() => handleApprove(o.id)}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white px-4 py-2.5 text-xs font-semibold transition-colors"
                  >
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    {busyId === o.id ? "Memproses..." : "Setujui Bayar & Terbitkan Lisensi"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
