import {
  KeyRound, CheckCircle2, Clock, Copy, FileText,
  RefreshCw, AlertCircle, CalendarClock, Download, PackageCheck
} from "lucide-react";
import { PaymentProofForm } from "./PaymentProofForm";
import type { PortalOrder } from "./PortalModals";

export interface AppRelease {
  id: string;
  product_slug: string;
  product_name: string;
  version: string;
  platform: string;
  download_url: string;
  sha256_checksum: string;
  release_notes: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
const getRemainingDays = (validUntil?: string | null) =>
  validUntil ? Math.ceil((new Date(validUntil).getTime() - Date.now()) / 86400000) : null;

export function ReleaseHubSection({ releases }: { releases: AppRelease[] }) {
  if (releases.length === 0) return null;
  return (
    <div className="no-print rounded-3xl border border-emerald-200 bg-emerald-50/50 p-6 space-y-4">
      <div className="flex items-center gap-2">
        <PackageCheck className="h-5 w-5 text-emerald-700" />
        <h2 className="font-display text-lg font-extrabold text-slate-950">Hub Unduhan Paket Aplikasi Resmi (Installer)</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {releases.map((rel) => (
          <div key={rel.id} className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="font-display font-extrabold text-sm text-slate-950">{rel.product_name}</span>
              <span className="rounded-full bg-emerald-100 text-emerald-800 font-mono-code text-[10px] font-bold px-2.5 py-0.5">{rel.version}</span>
            </div>
            <p className="text-xs text-slate-600">{rel.release_notes}</p>
            <p className="font-mono-code text-[10px] text-slate-400 truncate">Platform: {rel.platform} • SHA256: {rel.sha256_checksum.slice(0, 18)}...</p>
            <a href={rel.download_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 hover:bg-indigo-600 text-white px-3.5 py-2 text-xs font-bold">
              <Download className="h-3.5 w-3.5" /> Unduh Installer Resmi
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

interface OrderCardProps {
  order: PortalOrder;
  token: string;
  onReload: () => void;
  onPrint: (order: PortalOrder) => void;
  onRenew: (order: PortalOrder) => void;
}

export function PortalOrderCard({ order: o, token, onReload, onPrint, onRenew }: OrderCardProps) {
  const remDays = getRemainingDays(o.valid_until);
  const isSub = o.billing_cycle !== "ONE_TIME" && o.billing_cycle !== "PERPETUAL";

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono-code text-xs font-bold text-slate-400">{o.order_number}</span>
          <h3 className="font-display text-lg font-bold text-slate-950">{o.product_name} — {o.plan_name}</h3>
          <p className="text-xs text-slate-500">{o.customer_name} • {fmtRp(o.total_amount)}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
          o.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
          o.status === "VERIFYING" ? "bg-amber-50 text-amber-700 border border-amber-200" :
          o.status === "REJECTED" ? "bg-rose-50 text-rose-700 border border-rose-200" : "bg-slate-100 text-slate-700"
        }`}>
          {o.status === "COMPLETED" ? <><CheckCircle2 className="h-3.5 w-3.5" /> LISENSI AKTIF</> :
           o.status === "VERIFYING" ? <><Clock className="h-3.5 w-3.5" /> MENUNGGU VERIFIKASI ADMIN</> :
           o.status === "REJECTED" ? <><AlertCircle className="h-3.5 w-3.5" /> DITOLAK / UNGGAH ULANG</> : "MENUNGGU BUKTI TRANSFER"}
        </span>
      </div>

      {o.status === "REJECTED" && o.rejection_reason && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800">
          <strong>Catatan Admin:</strong> {o.rejection_reason}
        </div>
      )}

      {(o.status === "PENDING_PAYMENT" || o.status === "REJECTED") && (
        <PaymentProofForm orderNumber={o.order_number} token={token} onSuccess={onReload} />
      )}

      {o.license_key && (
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
                <button type="button" onClick={() => onPrint(o)} className="rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 font-mono-code text-xs flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-indigo-300" /> {o.invoice_number}
                </button>
              )}
              <button type="button" onClick={() => navigator.clipboard.writeText(o.license_key || "")} className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5">
                <Copy className="h-3.5 w-3.5" /> Salin Key
              </button>
            </div>
          </div>
          <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <CalendarClock className="h-3.5 w-3.5 text-cyan-400" />
              {remDays === null ? "Masa Aktif: Selamanya (Lisensi Jual Putus)" : remDays > 0 ? `Aktif hingga ${new Date(o.valid_until!).toLocaleDateString("id-ID")} (Sisa ${remDays} hari)` : "Masa aktif habis"}
            </span>
            {isSub && (
              <button type="button" onClick={() => onRenew(o)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-300 hover:bg-cyan-300 text-slate-950 px-3 py-1.5 font-bold text-xs">
                <RefreshCw className="h-3.5 w-3.5" /> Perpanjang Masa Aktif
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
