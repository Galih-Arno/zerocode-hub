import { notifyError, confirmDialog } from "../../lib/notify";
import { useState } from "react";
import {
  KeyRound, CheckCircle2, Clock, Copy, Check, FileText,
  RefreshCw, AlertCircle, CalendarClock, Download, PackageCheck, Trash2, MonitorSmartphone, RotateCcw
} from "lucide-react";
import { readApiError } from "../../lib/api";
import { PaymentProofForm } from "./PaymentProofForm";
import { PortalAddonsPanel } from "./PortalAddonsPanel";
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

export interface DeviceSeat {
  id: string;
  license_id: string;
  machine_id: string;
  device_name: string;
  activated_at: string;
  last_seen_at: string;
}

export interface LicenseQuotaInfo {
  license_id: string;
  license_key: string;
  max_seats: number;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
const getRemainingDays = (validUntil?: string | null) =>
  validUntil ? Math.ceil((new Date(validUntil).getTime() - Date.now()) / 86400000) : null;

export function ReleaseHubSection({ releases }: { releases: AppRelease[] }) {
  if (releases.length === 0) return null;
  return (
    <div className="no-print zc-neu-card zc-neu-stagger rounded-3xl overflow-hidden">
      <div className="bg-emerald-300 border-b-2 border-slate-900 px-6 py-3.5 flex items-center gap-2.5">
        <div className="bg-white border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] h-8 w-8 rounded-xl flex items-center justify-center text-slate-950">
          <PackageCheck className="h-4 w-4" />
        </div>
        <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-950">Hub Unduhan Paket Aplikasi Resmi (Installer)</h2>
      </div>
      <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {releases.map((rel, idx) => (
          <div key={rel.id} style={{ animationDelay: `${idx * 65}ms` }} className="zc-neu-card zc-neu-card-hover zc-neu-stagger rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-display font-extrabold text-sm text-slate-900">{rel.product_name}</span>
              <span className="bg-white border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] rounded-full text-emerald-700 font-mono-code text-[10px] font-bold px-2.5 py-0.5">{rel.version}</span>
            </div>
            <p className="text-xs text-slate-600">{rel.release_notes}</p>
            <p className="font-mono-code text-[10px] text-slate-500 truncate">Platform: {rel.platform} • SHA256: {rel.sha256_checksum.slice(0, 18)}...</p>
            <a href={rel.download_url} target="_blank" rel="noreferrer" className="zc-neu-btn-primary zc-shimmer-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold">
              <Download className="h-3.5 w-3.5" /> Unduh Installer Resmi
            </a>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

interface OrderCardProps {
  order: PortalOrder;
  index?: number;
  token: string;
  quota?: LicenseQuotaInfo;
  seats?: DeviceSeat[];
  onReload: () => void;
  onPrint: (order: PortalOrder) => void;
  onRenew: (order: PortalOrder) => void;
}

export function PortalOrderCard({ order: o, index = 0, token, quota, seats = [], onReload, onPrint, onRenew }: OrderCardProps) {
  const [copied, setCopied] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [resettingSeats, setResettingSeats] = useState(false);
  const remDays = getRemainingDays(o.valid_until);
  const isSub = true;

  const handleCopy = () => {
    navigator.clipboard.writeText(o.license_key || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCancel = async () => {
    setCanceling(true);
    try {
      const res = await fetch(`/api/v1/portal/orders/${o.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        notifyError(await readApiError(res, "Gagal membatalkan pesanan"));
        return;
      }
      onReload();
    } finally {
      setCanceling(false);
    }
  };

  const handleResetSeats = async () => {
    if (!quota?.license_id) return;
    if (!(await confirmDialog("Reset aktivasi perangkat lama? Perangkat sebelumnya harus aktivasi ulang saat online."))) return;
    setResettingSeats(true);
    try {
      const res = await fetch(`/api/v1/portal/licenses/${quota.license_id}/reset-seats`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        notifyError(await readApiError(res, "Gagal mereset slot perangkat"));
        return;
      }
      onReload();
    } finally {
      setResettingSeats(false);
    }
  };

  return (
    <div style={{ animationDelay: `${index * 70}ms` }} className="zc-neu-card zc-neu-card-hover zc-neu-stagger rounded-3xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono-code text-xs font-bold text-slate-500">{o.order_number}</span>
          <h3 className="font-display text-lg font-bold text-slate-900">{o.product_name} <span className="font-mono-code text-xs font-bold text-indigo-700">({o.billing_cycle === "MONTHLY" ? "Bulanan" : "Tahunan"})</span></h3>
          <p className="text-xs text-slate-600">{o.customer_name} • {fmtRp(o.total_amount)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
            o.status === "COMPLETED" ? "bg-lime-300 text-slate-950" :
            o.status === "VERIFYING" ? "bg-amber-200 text-slate-950" :
            o.status === "REJECTED" ? "bg-rose-200 text-rose-950" : "bg-cyan-100 text-slate-950"
          }`}>
            {o.status === "COMPLETED" ? <><CheckCircle2 className="h-3.5 w-3.5" /> LISENSI AKTIF</> :
             o.status === "VERIFYING" ? <><Clock className="h-3.5 w-3.5" /> MENUNGGU VERIFIKASI ADMIN</> :
             o.status === "REJECTED" ? <><AlertCircle className="h-3.5 w-3.5" /> DITOLAK / UNGGAH ULANG</> : "MENUNGGU BUKTI TRANSFER"}
          </span>
          {o.status === "PENDING_PAYMENT" && (
            <button type="button" disabled={canceling} onClick={handleCancel} title="Batalkan Pesanan" className="zc-neu-btn inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer">
              <Trash2 className="h-3.5 w-3.5" /> {canceling ? "..." : "Batalkan"}
            </button>
          )}
        </div>
      </div>

      {o.status === "REJECTED" && o.rejection_reason && (
        <div className="zc-neu-inset rounded-2xl p-3.5 text-xs text-rose-800">
          <strong>Catatan Admin:</strong> {o.rejection_reason}
        </div>
      )}

      {(o.status === "PENDING_PAYMENT" || o.status === "REJECTED") && (
        <PaymentProofForm orderNumber={o.order_number} token={token} onSuccess={onReload} />
      )}

      {o.license_key && (
        <div className="rounded-2xl bg-[#090d16] text-white p-4 space-y-3 shadow-inner">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-emerald-400" /> Serial License Key Resmi
              </span>
              <p className="font-mono-code text-base sm:text-lg font-bold text-emerald-400 mt-0.5">{o.license_key}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {o.invoice_number && (
                <button type="button" onClick={() => onPrint(o)} className="rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 font-mono-code text-xs flex items-center gap-1.5 transition-colors cursor-pointer">
                  <FileText className="h-3.5 w-3.5 text-indigo-300" /> {o.invoice_number}
                </button>
              )}
              <button type="button" onClick={handleCopy} className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer">
                {copied ? <><Check className="h-3.5 w-3.5 text-lime-300" /> Key Disalin!</> : <><Copy className="h-3.5 w-3.5" /> Salin Key</>}
              </button>
            </div>
          </div>

          <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <MonitorSmartphone className="h-3.5 w-3.5 text-emerald-400" />
              Perangkat Aktif: <strong className="text-white">{seats.length} / {quota?.max_seats ?? 1}</strong>
              {seats.length > 0 && <span className="text-slate-400">({seats.map((s) => s.device_name).join(", ")})</span>}
            </span>
            {seats.length > 0 && quota?.license_id && (
              <button type="button" disabled={resettingSeats} onClick={handleResetSeats} className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-rose-500/80 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer">
                <RotateCcw className="h-3 w-3" /> {resettingSeats ? "Mereset..." : "Reset Perangkat"}
              </button>
            )}
          </div>

          <PortalAddonsPanel productSlug={o.product_slug} activeModules={o.active_modules} />

          <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <CalendarClock className="h-3.5 w-3.5 text-cyan-400" />
              {remDays === null ? "Masa Aktif: Berlangganan Aktif" : remDays > 0 ? `Aktif hingga ${new Date(o.valid_until!).toLocaleDateString("id-ID")} (Sisa ${remDays} hari)` : "Masa aktif habis"}
            </span>
            {isSub && (
              <button type="button" onClick={() => onRenew(o)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-300 hover:bg-cyan-300 text-slate-950 px-3 py-1.5 font-bold text-xs transition-colors cursor-pointer">
                <RefreshCw className="h-3.5 w-3.5" /> Perpanjang Masa Aktif
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
