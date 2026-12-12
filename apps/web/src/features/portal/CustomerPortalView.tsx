import { useEffect, useState } from "react";
import {
  KeyRound, Search, CheckCircle2, Clock, Copy, FileText, ArrowLeft,
  Send, RefreshCw, Printer, AlertCircle, CalendarClock, X
} from "lucide-react";
import { InvoiceA4Sheet } from "../print/InvoiceA4Sheet";

interface PortalOrder {
  id: string;
  order_number: string;
  customer_name: string;
  pic_name: string;
  pic_email: string;
  product_slug: string;
  product_name: string;
  plan_name: string;
  billing_cycle: string;
  subtotal_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_proof_note?: string;
  rejection_reason?: string;
  status: string;
  invoice_number?: string;
  license_key?: string;
  license_status?: string;
  valid_until?: string | null;
  created_at: string;
}

interface RenewalPlan {
  plan_code: string;
  product_slug: string;
  name: string;
  billing_cycle: string;
  price_idr: number;
}

interface Props {
  initialEmail?: string;
  initialCode?: string;
  onBackStore: () => void;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

const getRemainingDays = (validUntil?: string | null) => {
  if (!validUntil) return null;
  const diff = new Date(validUntil).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
};

export function CustomerPortalView({ initialEmail = "", initialCode = "", onBackStore }: Props) {
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState(initialCode);
  const [orders, setOrders] = useState<PortalOrder[]>([]);
  const [plans, setPlans] = useState<RenewalPlan[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const [proofNotes, setProofNotes] = useState<Record<string, string>>({});
  const [submittingProof, setSubmittingProof] = useState<string | null>(null);

  const [renewTarget, setRenewTarget] = useState<PortalOrder | null>(null);
  const [selectedPlanCode, setSelectedPlanCode] = useState("");
  const [renewBusy, setRenewBusy] = useState(false);

  const [printOrder, setPrintOrder] = useState<PortalOrder | null>(null);

  useEffect(() => {
    fetch("/api/v1/plans")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (j?.success && Array.isArray(j.data)) {
          setPlans(j.data.filter((p: RenewalPlan) => p.billing_cycle === "MONTHLY" || p.billing_cycle === "YEARLY"));
        }
      })
      .catch(() => {});
  }, []);

  const runLookup = async (eVal: string, cVal: string) => {
    if (!eVal.trim() || !cVal.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/portal/lookup?email=${encodeURIComponent(eVal)}&code=${encodeURIComponent(cVal)}`);
      const json = await res.json();
      if (json.success) setOrders(json.data);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  useEffect(() => {
    if (initialEmail && initialCode) runLookup(initialEmail, initialCode);
  }, [initialEmail, initialCode]);

  const handleConfirmProof = async (orderNumber: string) => {
    const note = (proofNotes[orderNumber] || "").trim();
    if (!note) return;
    setSubmittingProof(orderNumber);
    try {
      const res = await fetch(`/api/v1/orders/${encodeURIComponent(orderNumber)}/confirm-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pic_email: email.trim(), payment_proof_note: note }),
      });
      if (res.ok) {
        await runLookup(email, code);
      }
    } finally {
      setSubmittingProof(null);
    }
  };

  const openRenewalModal = (o: PortalOrder) => {
    const matching = plans.filter((p) => p.product_slug === o.product_slug);
    setRenewTarget(o);
    setSelectedPlanCode(matching[0]?.plan_code || "");
  };

  const handleSubmitRenewal = async () => {
    if (!renewTarget?.license_key || !selectedPlanCode) return;
    setRenewBusy(true);
    try {
      const res = await fetch("/api/v1/portal/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pic_email: email.trim(),
          license_key: renewTarget.license_key,
          plan_code: selectedPlanCode,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setRenewTarget(null);
        await runLookup(email, code);
      }
    } finally {
      setRenewBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <button onClick={onBackStore} className="no-print inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Etalase Produk
      </button>

      <div className="no-print rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-6 sm:p-8">
        <span className="font-mono-code text-[11px] font-bold uppercase tracking-widest text-indigo-600">// CUSTOMER_LICENSE_PORTAL</span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">Portal Lisensi &amp; Pesanan Pelanggan</h1>
        <p className="text-sm text-slate-600 mt-1">
          Lacak status pembayaran, unggah konfirmasi transfer susulan, cetak salinan invoice, dan perpanjang masa aktif lisensi Anda.
        </p>

        <form onSubmit={(e) => { e.preventDefault(); runLookup(email, code); }} className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email PIC saat pembelian" className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-indigo-600 focus:outline-none" />
          <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Nomor Order (ORD-...) / Serial Key" className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-mono-code uppercase focus:border-indigo-600 focus:outline-none" />
          <button disabled={loading} type="submit" className="rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white font-semibold px-5 py-3 text-sm flex items-center justify-center gap-2 transition-colors">
            <Search className="h-4 w-4" /> {loading ? "Mencari..." : "Cek Pesanan & Lisensi"}
          </button>
        </form>
      </div>

      {searched && orders.length === 0 && (
        <div className="no-print rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Data pesanan tidak ditemukan. Pastikan Email PIC dan Nomor Pesanan / Serial Key sudah sesuai.
        </div>
      )}

      <div className="no-print space-y-4">
        {orders.map((o) => {
          const remDays = getRemainingDays(o.valid_until);
          const isSub = o.billing_cycle !== "ONE_TIME" && o.billing_cycle !== "PERPETUAL";

          return (
            <div key={o.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono-code text-xs font-bold text-slate-400">{o.order_number}</span>
                  <h3 className="font-display text-lg font-bold text-slate-950">{o.product_name} — {o.plan_name}</h3>
                  <p className="text-xs text-slate-500">{o.customer_name} • PIC: {o.pic_name} • {fmtRp(o.total_amount)}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                  o.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                  o.status === "VERIFYING" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                  o.status === "REJECTED" ? "bg-rose-50 text-rose-700 border border-rose-200" :
                  "bg-slate-100 text-slate-700"
                }`}>
                  {o.status === "COMPLETED" ? <><CheckCircle2 className="h-3.5 w-3.5" /> LISENSI AKTIF</> :
                   o.status === "VERIFYING" ? <><Clock className="h-3.5 w-3.5" /> MENUNGGU VERIFIKASI ADMIN</> :
                   o.status === "REJECTED" ? <><AlertCircle className="h-3.5 w-3.5" /> DITOLAK / PERLU PERBAIKAN</> :
                   "MENUNGGU PEMBAYARAN"}
                </span>
              </div>

              {o.status === "REJECTED" && o.rejection_reason && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-800">
                  <span className="font-bold">Catatan Penolakan Admin:</span> {o.rejection_reason}
                </div>
              )}

              {(o.status === "PENDING_PAYMENT" || o.status === "REJECTED") && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-slate-800">
                    Konfirmasi Pembayaran Transfer (BCA 8890-1122-3344 / BRI 0021-01-009988-50-1 a.n. ZEROCODE)
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={proofNotes[o.order_number] || ""}
                      onChange={(e) => setProofNotes({ ...proofNotes, [o.order_number]: e.target.value })}
                      placeholder="Contoh: Transfer BCA a.n. Budi Santoso Rp 1.750.000 tgl 12/12"
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={submittingProof === o.order_number || !(proofNotes[o.order_number] || "").trim()}
                      onClick={() => handleConfirmProof(o.order_number)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 text-xs font-bold"
                    >
                      <Send className="h-3.5 w-3.5" /> {submittingProof === o.order_number ? "Mengirim..." : "Kirim Bukti Bayar"}
                    </button>
                  </div>
                </div>
              )}

              {o.license_key ? (
                <div className="rounded-2xl bg-slate-950 text-white p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <KeyRound className="h-3.5 w-3.5 text-emerald-400" /> Serial License Key Resmi
                      </span>
                      <p className="font-mono-code text-base sm:text-lg font-bold text-emerald-400 mt-0.5">{o.license_key}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {o.invoice_number && (
                        <button
                          type="button"
                          onClick={() => setPrintOrder(o)}
                          className="rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 font-mono-code text-xs flex items-center gap-1.5"
                        >
                          <FileText className="h-3.5 w-3.5 text-indigo-300" /> {o.invoice_number}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigator.clipboard.writeText(o.license_key || "")}
                        className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Copy className="h-3.5 w-3.5" /> Salin Key
                      </button>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                      <CalendarClock className="h-3.5 w-3.5 text-cyan-400" />
                      {remDays === null
                        ? "Masa Aktif: Selamanya (Lisensi Jual Putus)"
                        : remDays > 0
                        ? `Aktif hingga ${new Date(o.valid_until!).toLocaleDateString("id-ID")} (Sisa ${remDays} hari)`
                        : "Masa aktif telah habis — segera perpanjang"}
                    </span>
                    {isSub && (
                      <button
                        type="button"
                        onClick={() => openRenewalModal(o)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-lime-300 hover:bg-cyan-300 text-slate-950 px-3 py-1.5 font-bold text-xs"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Perpanjang Masa Aktif
                      </button>
                    )}
                  </div>
                </div>
              ) : o.status === "VERIFYING" ? (
                <p className="text-xs text-slate-500 bg-slate-50 rounded-2xl p-3.5">
                  Bukti transfer Anda sedang diverifikasi Admin. Serial License Key dan Invoice resmi akan otomatis muncul di sini setelah disetujui.
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {renewTarget && (
        <div className="no-print fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-slate-950">Perpanjang Masa Aktif Lisensi</h3>
              <button onClick={() => setRenewTarget(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Serial Key <span className="font-mono-code font-bold text-indigo-700">{renewTarget.license_key}</span> akan tetap sama dan masa aktifnya langsung bertambah setelah pembayaran dikonfirmasi.
            </p>
            <div className="space-y-2">
              {plans
                .filter((p) => p.product_slug === renewTarget.product_slug)
                .map((p) => (
                  <label
                    key={p.plan_code}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 cursor-pointer ${
                      selectedPlanCode === p.plan_code ? "border-indigo-600 bg-indigo-50/50" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="renew_plan"
                        checked={selectedPlanCode === p.plan_code}
                        onChange={() => setSelectedPlanCode(p.plan_code)}
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-950">{p.name}</p>
                        <p className="text-[11px] text-slate-500">{p.billing_cycle === "MONTHLY" ? "+1 Bulan" : "+1 Tahun"}</p>
                      </div>
                    </div>
                    <span className="font-mono-code text-xs font-extrabold text-slate-950">{fmtRp(p.price_idr)}</span>
                  </label>
                ))}
            </div>
            <button
              type="button"
              disabled={renewBusy || !selectedPlanCode}
              onClick={handleSubmitRenewal}
              className="w-full rounded-2xl bg-slate-950 hover:bg-indigo-600 disabled:opacity-50 text-white py-3 text-xs font-bold"
            >
              {renewBusy ? "Membuat Tagihan Perpanjangan..." : "Buat Order Perpanjangan Sekarang"}
            </button>
          </div>
        </div>
      )}

      {printOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-[210mm] mx-auto space-y-4">
            <div className="no-print flex items-center justify-between bg-white rounded-2xl px-4 py-3 border border-slate-200">
              <span className="font-mono-code text-xs font-bold text-slate-700">
                Salinan Invoice Resmi • {printOrder.invoice_number}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white px-4 py-2 text-xs font-bold"
                >
                  <Printer className="h-3.5 w-3.5" /> Cetak / Simpan PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPrintOrder(null)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
                >
                  Tutup
                </button>
              </div>
            </div>
            <InvoiceA4Sheet
              invoiceNumber={printOrder.invoice_number || printOrder.order_number}
              status={printOrder.status === "COMPLETED" ? "PAID" : "UNPAID"}
              clientName={printOrder.customer_name}
              clientEmail={printOrder.pic_email}
              issueDate={printOrder.created_at}
              dueDate={printOrder.created_at}
              items={[
                {
                  id: "1",
                  description: `${printOrder.product_name} — ${printOrder.plan_name} (${printOrder.license_key || printOrder.order_number})`,
                  qty: 1,
                  unitPrice: printOrder.subtotal_amount || printOrder.total_amount,
                },
              ]}
              discount={printOrder.discount_amount || 0}
              notes="Salinan resmi yang diunduh mandiri dari Portal Pelanggan ZEROCODE."
            />
          </div>
        </div>
      )}
    </div>
  );
}
