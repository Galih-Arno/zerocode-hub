import { useEffect, useState } from "react";
import { KeyRound, Search, CheckCircle2, Clock, Copy, FileText, ArrowLeft } from "lucide-react";

interface PortalOrder {
  id: string;
  order_number: string;
  customer_name: string;
  pic_name: string;
  pic_email: string;
  product_name: string;
  plan_name: string;
  billing_cycle: string;
  total_amount: number;
  status: string;
  invoice_number?: string;
  license_key?: string;
}

interface Props {
  initialEmail?: string;
  initialCode?: string;
  onBackStore: () => void;
}

export function CustomerPortalView({ initialEmail = "", initialCode = "", onBackStore }: Props) {
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState(initialCode);
  const [orders, setOrders] = useState<PortalOrder[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <button onClick={onBackStore} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Etalase Produk
      </button>

      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-6 sm:p-8">
        <span className="font-mono-code text-[11px] font-bold uppercase tracking-widest text-indigo-600">// CUSTOMER_LICENSE_PORTAL</span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">Portal Lisensi &amp; Pesanan Pelanggan</h1>
        <p className="text-sm text-slate-600 mt-1">Lacak status verifikasi pembayaran, ambil Serial License Key aktif, dan lihat nomor invoice resmi Anda.</p>

        <form onSubmit={(e) => { e.preventDefault(); runLookup(email, code); }} className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email PIC saat pembelian" className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-indigo-600 focus:outline-none" />
          <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Nomor Order (ORD-...) / Serial Key" className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-mono-code uppercase focus:border-indigo-600 focus:outline-none" />
          <button disabled={loading} type="submit" className="rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white font-semibold px-5 py-3 text-sm flex items-center justify-center gap-2 transition-colors">
            <Search className="h-4 w-4" /> {loading ? "Mencari..." : "Cek Pesanan & Lisensi"}
          </button>
        </form>
      </div>

      {searched && orders.length === 0 && (
        <div className="rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Data pesanan tidak ditemukan. Pastikan Email PIC dan Nomor Pesanan / Serial Key sudah sesuai.
        </div>
      )}

      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono-code text-xs font-bold text-slate-400">{o.order_number}</span>
                <h3 className="font-display text-lg font-bold text-slate-950">{o.product_name} — {o.plan_name}</h3>
                <p className="text-xs text-slate-500">{o.customer_name} • PIC: {o.pic_name}</p>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                o.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                o.status === "VERIFYING" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                "bg-slate-100 text-slate-700"
              }`}>
                {o.status === "COMPLETED" ? <><CheckCircle2 className="h-3.5 w-3.5" /> LISENSI AKTIF</> :
                 o.status === "VERIFYING" ? <><Clock className="h-3.5 w-3.5" /> MENUNGGU VERIFIKASI ADMIN</> :
                 "MENUNGGU PEMBAYARAN"}
              </span>
            </div>

            {o.license_key ? (
              <div className="rounded-2xl bg-slate-950 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5 text-emerald-400" /> Serial License Key Resmi
                  </span>
                  <p className="font-mono-code text-base sm:text-lg font-bold text-emerald-400 mt-0.5">{o.license_key}</p>
                </div>
                <div className="flex items-center gap-2">
                  {o.invoice_number && (
                    <span className="rounded-xl bg-white/10 px-3 py-2 font-mono-code text-xs flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-indigo-300" /> {o.invoice_number}
                    </span>
                  )}
                  <button onClick={() => navigator.clipboard.writeText(o.license_key || "")} className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5">
                    <Copy className="h-3.5 w-3.5" /> Salin Key
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 bg-slate-50 rounded-2xl p-3.5">
                Serial License Key dan Invoice resmi akan otomatis tampil di sini segera setelah Admin memverifikasi bukti pembayaran Anda.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
