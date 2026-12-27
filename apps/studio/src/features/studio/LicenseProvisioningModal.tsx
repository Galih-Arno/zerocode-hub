import { useState } from "react";
import { Server, Save, X, ExternalLink } from "lucide-react";
import { readApiError } from "../../lib/api";
import type { LicenseRow } from "./types";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "PENDING — Menunggu Penyiapan VPS" },
  { value: "PROVISIONING", label: "PROVISIONING — Sedang Disiapkan" },
  { value: "READY", label: "READY — Siap Diakses Klien" },
];

export function LicenseProvisioningModal({
  token,
  license,
  onClose,
  onSaved,
}: {
  token: string;
  license: LicenseRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [status, setStatus] = useState(license.provisioning_status || "PENDING");
  const [instanceUrl, setInstanceUrl] = useState(license.instance_url || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanUrl = instanceUrl.trim();
    if (status === "READY" && !cleanUrl) {
      setError("URL Instansi wajib diisi jika status disetel READY.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/licenses/${license.id}/provisioning`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          provisioning_status: status,
          instance_url: cleanUrl || null,
        }),
      });
      if (!res.ok) {
        setError(await readApiError(res, "Gagal menyimpan status provisioning"));
        return;
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSave} className="zc-neu-card rounded-3xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-300/60 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 font-mono-code text-[11px] font-bold uppercase text-indigo-700">
              <Server className="h-3.5 w-3.5" /> Provisioning Server VPS
            </span>
            <h3 className="font-display text-lg font-extrabold text-slate-900 mt-0.5">{license.org}</h3>
            <p className="font-mono-code text-[11px] text-slate-500">{license.product} • {license.key}</p>
          </div>
          <button type="button" onClick={onClose} className="zc-neu-btn p-1.5 rounded-full text-slate-600 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Status Provisioning</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="zc-neu-inset w-full rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">URL Aplikasi Instansi</label>
            <input
              type="url"
              value={instanceUrl}
              onChange={(e) => setInstanceUrl(e.target.value)}
              placeholder="https://smkbisa.skola.id atau http://localhost:5175"
              className="zc-neu-inset w-full rounded-xl px-3 py-2.5 text-xs text-slate-900"
            />
            {instanceUrl.trim() && (
              <a
                href={instanceUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-bold text-indigo-700 hover:underline"
              >
                <ExternalLink className="h-3 w-3" /> Uji buka URL di tab baru
              </a>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="zc-neu-btn rounded-full px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer">
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="zc-neu-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Menyimpan..." : "Simpan Status"}
          </button>
        </div>
      </form>
    </div>
  );
}
