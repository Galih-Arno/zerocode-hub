import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Eye, RefreshCw, ShoppingCart, Sparkles, X, XCircle } from "lucide-react";
import { readApiError } from "../../lib/api";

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
  proof_image_data?: string;
  sender_bank?: string;
  sender_name?: string;
  rejection_reason?: string;
  renewal_license_id?: string | null;
  status: string;
  invoice_number?: string;
  license_key?: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function OrdersFulfillmentTab({ token, onApproved }: { token: string; onApproved: () => void }) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [previewOrder, setPreviewOrder] = useState<AdminOrder | null>(null);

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
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        alert(await readApiError(res, "Gagal menyetujui pesanan"));
        return;
      }
      loadOrders();
      onApproved();
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectReason.trim()) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/admin/orders/${id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        alert(await readApiError(res, "Gagal menolak pesanan"));
        return;
      }
      setRejectingId(null);
      setRejectReason("");
      loadOrders();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-slate-950 flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-indigo-600" /> Pesanan Masuk &amp; Verifikasi Bukti Transfer
        </h3>
        <span className="text-xs text-slate-500">{orders.length} transaksi tercatat</span>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada transaksi dari portal pelanggan.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {orders.map((o) => (
            <div key={o.id} className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">{o.order_number}</span>
                    {o.renewal_license_id && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 px-2.5 py-0.5 font-mono-code text-[10px] font-bold">
                        <RefreshCw className="h-3 w-3" /> PERPANJANGAN LISENSI
                      </span>
                    )}
                    <span className="font-bold text-slate-950 text-sm">{o.customer_name}</span>
                    <span className="text-xs text-slate-500">• {o.product_name} ({o.plan_name})</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    PIC: <span className="font-semibold">{o.pic_name}</span> ({o.pic_email} • {o.pic_phone})
                  </p>
                  {(o.payment_proof_note || o.sender_bank) && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                        {o.sender_bank ? `${o.sender_bank} a.n. ${o.sender_name || "-"} • ` : ""}
                        Ref: <strong>{o.payment_proof_note}</strong>
                      </span>
                      {o.proof_image_data && (
                        <button
                          type="button"
                          onClick={() => setPreviewOrder(o)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" /> Lihat Foto Struk Transfer
                        </button>
                      )}
                    </div>
                  )}
                  {o.status === "REJECTED" && o.rejection_reason && (
                    <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 inline-block">
                      Ditolak: <span className="font-semibold">{o.rejection_reason}</span>
                    </p>
                  )}
                  {o.license_key && (
                    <p className="text-xs font-mono-code text-emerald-700 font-semibold">
                      ✓ Invoice: {o.invoice_number || "-"} | Lisensi: {o.license_key}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="text-right mr-1">
                    <span className="block text-[11px] text-slate-400">Nominal Bersih</span>
                    <span className="font-display font-extrabold text-base text-slate-950">{fmtRp(o.total_amount)}</span>
                  </div>

                  {o.status === "COMPLETED" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2.5 text-xs font-bold">
                      <CheckCircle2 className="h-4 w-4" /> Lunas &amp; Aktif
                    </span>
                  ) : o.status === "REJECTED" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 px-4 py-2.5 text-xs font-bold">
                      <Ban className="h-4 w-4" /> Ditolak
                    </span>
                  ) : (
                    <>
                      <button type="button" disabled={busyId === o.id} onClick={() => { setRejectingId(rejectingId === o.id ? null : o.id); setRejectReason(""); }} className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-3.5 py-2.5 text-xs font-bold">
                        <XCircle className="h-4 w-4" /> Tolak
                      </button>
                      <button type="button" disabled={busyId === o.id} onClick={() => handleApprove(o.id)} className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white px-4 py-2.5 text-xs font-semibold">
                        <Sparkles className="h-4 w-4 text-amber-300" />
                        {busyId === o.id ? "Memproses..." : "Setujui & Aktifkan"}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {rejectingId === o.id && (
                <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row gap-2">
                  <input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Tulis alasan penolakan (misal: Nominal kurang / Struk buram)..." className="flex-1 rounded-xl border border-rose-200 px-3.5 py-2 text-xs focus:border-rose-500 focus:outline-none" />
                  <button type="button" disabled={busyId === o.id || !rejectReason.trim()} onClick={() => handleReject(o.id)} className="rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white px-4 py-2 text-xs font-bold">
                    Konfirmasi Tolak Order
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {previewOrder && previewOrder.proof_image_data && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-950">Bukti Transfer • {previewOrder.order_number}</h4>
                <p className="text-xs text-slate-500">{previewOrder.sender_bank} a.n. {previewOrder.sender_name} • {fmtRp(previewOrder.total_amount)}</p>
              </div>
              <button type="button" onClick={() => setPreviewOrder(null)} className="p-2 rounded-full hover:bg-slate-100 text-slate-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-2xl bg-slate-100 p-2 flex items-center justify-center">
              {previewOrder.proof_image_data.startsWith("data:application/pdf") ? (
                <iframe src={previewOrder.proof_image_data} title="Bukti PDF" className="w-full h-[65vh] rounded-xl" />
              ) : (
                <img src={previewOrder.proof_image_data} alt="Struk Transfer" className="max-h-[65vh] w-auto rounded-xl object-contain" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
