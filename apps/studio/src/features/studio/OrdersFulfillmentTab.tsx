import { notifyError } from "../../lib/notify";
import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Eye, RefreshCw, Search, ShoppingCart, Sparkles, X, XCircle } from "lucide-react";
import { readApiError } from "../../lib/api";

interface AdminOrder {
  id: string; order_number: string; customer_name: string;
  pic_name: string; pic_phone: string; pic_email: string;
  product_name: string; plan_name: string; total_amount: number;
  payment_proof_note?: string; proof_image_data?: string;
  sender_bank?: string; sender_name?: string; rejection_reason?: string;
  renewal_license_id?: string | null; status: string;
  invoice_number?: string; license_key?: string;
  selected_category?: string | null; selected_modules?: string[];
}

type OrderFilter = "VERIFYING" | "COMPLETED" | "OTHER" | "ALL";
const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function OrdersFulfillmentTab({ token, onApproved }: { token: string; onApproved: () => void }) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filter, setFilter] = useState<OrderFilter>("VERIFYING");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [previewOrder, setPreviewOrder] = useState<AdminOrder | null>(null);

  const loadOrders = () => {
    fetch("/api/v1/admin/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((j) => { if (j.success) setOrders(j.data); })
      .catch((err) => console.warn("[OrdersFulfillmentTab] fetch fallback:", err));
  };

  useEffect(() => { loadOrders(); }, [token]);

  const handleApprove = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/admin/orders/${id}/approve`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) return notifyError(await readApiError(res, "Gagal menyetujui pesanan"));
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
      if (!res.ok || !json.success) return notifyError(await readApiError(res, "Gagal menolak pesanan"));
      setRejectingId(null);
      setRejectReason("");
      loadOrders();
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    VERIFYING: orders.filter((o) => o.status === "VERIFYING").length,
    COMPLETED: orders.filter((o) => o.status === "COMPLETED").length,
    OTHER: orders.filter((o) => o.status !== "VERIFYING" && o.status !== "COMPLETED").length,
    ALL: orders.length,
  };

  const q = search.trim().toLowerCase();
  const visible = orders.filter((o) => {
    const matchTab = filter === "ALL" || (filter === "OTHER" ? o.status !== "VERIFYING" && o.status !== "COMPLETED" : o.status === filter);
    const matchQ = !q || [o.order_number, o.customer_name, o.pic_name, o.pic_email, o.product_name].some((v) => (v || "").toLowerCase().includes(q));
    return matchTab && matchQ;
  });

  const tabs: { id: OrderFilter; label: string; count: number }[] = [
    { id: "VERIFYING", label: "Perlu Verifikasi", count: counts.VERIFYING },
    { id: "COMPLETED", label: "Lunas & Aktif", count: counts.COMPLETED },
    { id: "OTHER", label: "Ditolak / Lainnya", count: counts.OTHER },
    { id: "ALL", label: "Semua", count: counts.ALL },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-indigo-600" /> Pesanan Masuk &amp; Verifikasi Bukti Transfer
        </h3>
        <span className="zc-neu-pill rounded-full px-3 py-1 text-xs font-semibold text-slate-600">{visible.length} ditampilkan</span>
      </div>

      <div className="zc-neu-card rounded-2xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                filter === t.id ? "zc-neu-btn-primary text-white" : "text-slate-700 hover:bg-white/70"
              }`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 py-0.5 font-mono-code text-[10px] font-black ${filter === t.id ? "bg-lime-300 text-slate-950" : "bg-slate-200 text-slate-700"}`}>
                {t.count}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari order, klien, PIC, produk..." className="zc-neu-inset w-full rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900" />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="zc-neu-card rounded-3xl p-10 text-center text-sm text-slate-600">
          {orders.length === 0 ? "Belum ada transaksi dari portal pelanggan." : "Tidak ada pesanan pada filter atau pencarian ini."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {visible.map((o, idx) => (
            <div key={o.id} style={{ animationDelay: `${idx * 40}ms` }} className="zc-neu-card zc-neu-card-hover zc-neu-stagger rounded-3xl p-5 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="zc-neu-pill font-mono-code text-xs font-bold text-indigo-700 px-2.5 py-0.5 rounded-full">{o.order_number}</span>
                    {o.renewal_license_id && (
                      <span className="zc-neu-pill inline-flex items-center gap-1 rounded-full text-cyan-700 px-2.5 py-0.5 font-mono-code text-[10px] font-bold">
                        <RefreshCw className="h-3 w-3" /> PERPANJANGAN LISENSI
                      </span>
                    )}
                    <span className="font-bold text-slate-900 text-sm">{o.customer_name}</span>
                    <span className="text-xs text-slate-600">• {o.product_name} ({o.plan_name})</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    PIC: <span className="font-semibold text-slate-800">{o.pic_name}</span> ({o.pic_email} • {o.pic_phone})
                  </p>
                  {(o.selected_category || (o.selected_modules && o.selected_modules.length > 0)) && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {o.selected_category && (
                        <span className="zc-neu-pill rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase text-indigo-700">
                          Kategori: {o.selected_category}
                        </span>
                      )}
                      {(o.selected_modules || []).map((mod) => (
                        <span key={mod} className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-mono-code text-[10px] font-bold text-emerald-800">+{mod}</span>
                      ))}
                    </div>
                  )}
                  {(o.payment_proof_note || o.sender_bank) && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="zc-neu-inset text-xs text-amber-900 rounded-xl px-3 py-1.5">
                        {o.sender_bank ? `${o.sender_bank} a.n. ${o.sender_name || "-"} • ` : ""}Ref: <strong>{o.payment_proof_note}</strong>
                      </span>
                      {o.proof_image_data && (
                        <button type="button" onClick={() => setPreviewOrder(o)} className="zc-neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer">
                          <Eye className="h-3.5 w-3.5" /> Lihat Foto Struk Transfer
                        </button>
                      )}
                    </div>
                  )}
                  {o.status === "REJECTED" && o.rejection_reason && (
                    <p className="zc-neu-inset text-xs text-rose-700 rounded-xl px-3 py-1.5 inline-block">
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
                    <span className="block text-[11px] text-slate-500">Nominal Bersih</span>
                    <span className="font-display font-extrabold text-base text-slate-900">{fmtRp(o.total_amount)}</span>
                  </div>
                  {o.status === "COMPLETED" ? (
                    <span className="zc-neu-pill inline-flex items-center gap-1.5 rounded-2xl text-emerald-700 px-4 py-2.5 text-xs font-bold">
                      <CheckCircle2 className="h-4 w-4" /> Lunas &amp; Aktif
                    </span>
                  ) : o.status === "REJECTED" ? (
                    <span className="zc-neu-pill inline-flex items-center gap-1.5 rounded-2xl text-rose-700 px-4 py-2.5 text-xs font-bold">
                      <Ban className="h-4 w-4" /> Ditolak
                    </span>
                  ) : (
                    <>
                      <button type="button" disabled={busyId === o.id} onClick={() => { setRejectingId(rejectingId === o.id ? null : o.id); setRejectReason(""); }} className="zc-neu-btn inline-flex items-center gap-1.5 rounded-2xl text-rose-700 px-3.5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-50">
                        <XCircle className="h-4 w-4" /> Tolak
                      </button>
                      <button type="button" disabled={busyId === o.id} onClick={() => handleApprove(o.id)} className="zc-neu-btn-primary inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50">
                        <Sparkles className="h-4 w-4 text-amber-300" />
                        {busyId === o.id ? "Memproses..." : "Setujui & Aktifkan"}
                      </button>
                    </>
                  )}
                </div>
              </div>
              {rejectingId === o.id && (
                <div className="border-t border-slate-300/60 pt-3 flex flex-col sm:flex-row gap-2">
                  <input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Tulis alasan penolakan (misal: Nominal kurang / Struk buram)..." className="zc-neu-inset flex-1 rounded-xl px-3.5 py-2 text-xs text-slate-900" />
                  <button type="button" disabled={busyId === o.id || !rejectReason.trim()} onClick={() => handleReject(o.id)} className="rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white px-4 py-2 text-xs font-bold cursor-pointer">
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
          <div className="zc-neu-card rounded-3xl max-w-2xl w-full p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-300/60 pb-3">
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-900">Bukti Transfer • {previewOrder.order_number}</h4>
                <p className="text-xs text-slate-600">{previewOrder.sender_bank} a.n. {previewOrder.sender_name} • {fmtRp(previewOrder.total_amount)}</p>
              </div>
              <button type="button" onClick={() => setPreviewOrder(null)} className="zc-neu-btn p-2 rounded-full text-slate-600 cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[70vh] overflow-auto zc-neu-inset rounded-2xl p-2 flex items-center justify-center">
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
