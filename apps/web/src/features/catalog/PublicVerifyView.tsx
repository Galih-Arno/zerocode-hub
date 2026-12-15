import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, FileCheck2, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { readApiError } from "../../lib/api";

interface VerifyResult {
  doc_type: "LICENSE" | "INVOICE";
  code: string;
  status: string;
  product_name: string;
  license_model?: string;
  total_amount?: number;
  organization_masked: string;
  valid_until?: string | null;
  paid_at?: string | null;
  issued_at: string;
}

export function PublicVerifyView({ onBackStore }: { onBackStore: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);

  const runVerify = async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setBusy(true);
    setErr("");
    setResult(null);
    try {
      const res = await fetch(`/api/v1/public/verify?code=${encodeURIComponent(clean)}`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setErr(await readApiError(res, "Dokumen atau Serial Key tidak ditemukan"));
        return;
      }
      setResult(json.data);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("code");
    if (q) {
      setCode(q.toUpperCase());
      runVerify(q);
    }
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runVerify(code);
  };

  const isPositive = result && (result.status === "ACTIVE" || result.status === "PAID" || result.status === "PERPETUAL");

  return (
    <div className="min-h-screen zc-neu-bg flex flex-col">
      <header className="zc-neu-header sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="zc-neu-btn h-9 w-9 rounded-xl flex items-center justify-center font-mono-code text-xl font-black text-indigo-600">;</div>
            <span className="font-display font-extrabold text-sm sm:text-base text-slate-950">ZEROCODE REGISTRY VERIFIER</span>
          </div>
          <button type="button" onClick={onBackStore} className="zc-neu-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-6">
        <div className="zc-neu-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-300 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3 py-1 font-mono-code text-[11px] font-extrabold text-slate-950">
              <ShieldCheck className="h-3.5 w-3.5" /> PORTAL AUDIT KEASLIAN DOKUMEN
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-slate-950">
              Verifikasi Invoice &amp; Serial License Key
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Masukkan nomor faktur resmi (<code className="font-mono-code font-bold text-slate-900">INV-...</code>) atau kunci lisensi perangkat lunak (<code className="font-mono-code font-bold text-slate-900">ZC-...</code>) untuk memvalidasi keaslian dokumen pengadaan instansi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Contoh: INV-202612-XXXXX atau ZC-RAPO-2026-XXXXXXXX"
                className="zc-neu-inset w-full rounded-2xl pl-10 pr-4 py-3 font-mono-code text-sm font-bold text-slate-950 uppercase"
              />
            </div>
            <button disabled={busy} type="submit" className="zc-neu-btn-primary rounded-2xl px-6 py-3 text-sm font-extrabold cursor-pointer">
              {busy ? "Memeriksa..." : "Periksa Keaslian"}
            </button>
          </form>

          {err && (
            <div className="rounded-2xl bg-rose-100 border-2 border-slate-900 shadow-[3px_3px_0_#0f172a] p-4 flex items-start gap-3 text-xs font-bold text-rose-950">
              <ShieldAlert className="h-5 w-5 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-extrabold">Dokumen Tidak Terdaftar</p>
                <p className="font-medium mt-0.5">{err}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="rounded-2xl bg-white border-2 border-slate-900 shadow-[4px_4px_0_#0f172a] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5 text-indigo-600" />
                  <span className="font-mono-code text-sm font-black text-slate-950">{result.code}</span>
                </div>
                <span className={`border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold ${
                  isPositive ? "bg-lime-300 text-slate-950" : "bg-amber-200 text-slate-950"
                }`}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {result.doc_type === "LICENSE" ? `LISENSI ${result.status}` : `INVOICE ${result.status}`}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <dt className="text-slate-500 font-semibold">Aplikasi Terdaftar</dt>
                  <dd className="font-display font-extrabold text-sm text-slate-950 mt-0.5">{result.product_name}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <dt className="text-slate-500 font-semibold">Pemegang Lisensi (Privasi Terjaga)</dt>
                  <dd className="font-mono-code font-bold text-sm text-slate-950 mt-0.5">{result.organization_masked}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <dt className="text-slate-500 font-semibold">Tanggal Penerbitan</dt>
                  <dd className="font-mono-code font-bold text-slate-900 mt-0.5">{new Date(result.issued_at).toLocaleDateString("id-ID")}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <dt className="text-slate-500 font-semibold">{result.doc_type === "LICENSE" ? "Masa Berlaku" : "Nominal Tercatat"}</dt>
                  <dd className="font-mono-code font-bold text-slate-900 mt-0.5">
                    {result.doc_type === "LICENSE"
                      ? (result.valid_until ? new Date(result.valid_until).toLocaleDateString("id-ID") : "PERMANEN (JUAL PUTUS)")
                      : `Rp ${Math.round(result.total_amount || 0).toLocaleString("id-ID")}`}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
