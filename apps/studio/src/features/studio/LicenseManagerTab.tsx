import { useState } from "react";
import { Search, CheckCircle2, Ban, RefreshCw, Copy, Check, RotateCcw, Layers, Server } from "lucide-react";
import { LicenseModulesModal } from "./LicenseModulesModal";
import { LicenseProvisioningModal } from "./LicenseProvisioningModal";
import { readApiError } from "../../lib/api";
import type { LicenseRow } from "./types";

type StatusFilter = "ALL" | "ACTIVE" | "SUSPENDED";

export function LicenseManagerTab({
  token,
  licenses,
  onReload,
}: {
  token: string;
  licenses: LicenseRow[];
  onReload: () => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [moduleTarget, setModuleTarget] = useState<LicenseRow | null>(null);
  const [provTarget, setProvTarget] = useState<LicenseRow | null>(null);
  const [actionError, setActionError] = useState("");

  const runAction = async (id: string, url: string, opts: RequestInit, fallbackMsg: string) => {
    setActionError("");
    setBusyId(id);
    try {
      const res = await fetch(url, opts);
      if (!res.ok) {
        setActionError(await readApiError(res, fallbackMsg));
        return;
      }
      onReload();
    } finally {
      setBusyId(null);
    }
  };

  const toggleStatus = (id: string, current: string) =>
    runAction(
      id,
      `/api/v1/licenses/${id}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: current === "ACTIVE" ? "SUSPENDED" : "ACTIVE" }),
      },
      "Gagal mengubah status lisensi"
    );

  const renewLicense = (id: string) =>
    runAction(
      id,
      `/api/v1/licenses/${id}/renew`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ months: 12 }),
      },
      "Gagal memperpanjang masa aktif lisensi"
    );

  const resetSeats = (id: string) =>
    runAction(
      id,
      `/api/v1/licenses/${id}/reset-seats`,
      { method: "POST", headers: { Authorization: `Bearer ${token}` } },
      "Gagal mereset slot perangkat"
    );

  const copyKey = (id: string, key: string) => {
    navigator.clipboard.writeText(key).catch(() => undefined);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const q = search.trim().toLowerCase();
  const filteredLicenses = licenses.filter((l) => {
    const matchStatus = statusFilter === "ALL" || l.status === statusFilter;
    const matchSearch =
      !q ||
      l.org.toLowerCase().includes(q) ||
      (l.key || "").toLowerCase().includes(q) ||
      l.product.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const filterBtns: { id: StatusFilter; label: string }[] = [
    { id: "ALL", label: `Semua (${licenses.length})` },
    { id: "ACTIVE", label: `Aktif (${licenses.filter((l) => l.status === "ACTIVE").length})` },
    { id: "SUSPENDED", label: `Ditangguhkan (${licenses.filter((l) => l.status !== "ACTIVE").length})` },
  ];

  return (
    <div className="space-y-4">
      {actionError && (
        <div className="rounded-2xl border-2 border-rose-600 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">{actionError}</div>
      )}

      <div className="zc-neu-card zc-neu-stagger rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-slate-300/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari klien, produk, atau serial key..."
                className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {filterBtns.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setStatusFilter(b.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                    statusFilter === b.id ? "zc-neu-btn-primary text-white" : "text-slate-700 hover:bg-white/70"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <span className="zc-neu-pill rounded-full px-3 py-1 font-mono-code text-[11px] font-semibold text-slate-600">
            Terbit otomatis via Persetujuan Pesanan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-200/50 text-xs font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3.5">Serial License Key</th>
                <th className="px-5 py-3.5">Institusi Klien</th>
                <th className="px-5 py-3.5">Produk &amp; Skema</th>
                <th className="px-5 py-3.5">Perangkat</th>
                <th className="px-5 py-3.5">Masa Aktif</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Kontrol Siklus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50">
              {filteredLicenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-xs text-slate-500">
                    Tidak ada lisensi pada filter atau pencarian ini.
                  </td>
                </tr>
              ) : (
                filteredLicenses.map((item) => (
                  <tr key={item.id} className="hover:bg-white/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="inline-flex items-center gap-2 font-mono-code text-xs font-bold text-slate-900">
                        <span>{item.key}</span>
                        <button type="button" onClick={() => copyKey(item.id, item.key)} title="Salin Serial Key" className="zc-neu-btn rounded-lg p-1.5 text-slate-600 hover:text-indigo-600 cursor-pointer">
                          {copiedId === item.id ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{item.org}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{item.product}</p>
                      <p className="font-mono-code text-[11px] text-slate-500">{item.model}</p>
                      {item.active_modules && item.active_modules.length > 0 && (
                        <p className="font-mono-code text-[10px] font-bold text-emerald-700 mt-0.5">Modul: {item.active_modules.join(", ")}</p>
                      )}
                      <p className="font-mono-code text-[10px] font-bold text-indigo-700 mt-0.5">
                        VPS: {item.provisioning_status || "PENDING"}{item.instance_url ? ` • ${item.instance_url}` : ""}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono-code text-xs font-bold text-slate-700">
                      {item.used_seats ?? 0} / {item.max_seats ?? 1}
                    </td>
                    <td className="px-5 py-3.5 font-mono-code text-xs text-slate-600">
                      {item.valid_until ? new Date(item.valid_until).toLocaleDateString("id-ID") : "Belum diatur"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`zc-neu-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${item.status === "ACTIVE" ? "text-emerald-700" : "text-rose-700"}`}>
                        {item.status === "ACTIVE" ? <CheckCircle2 className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button type="button" disabled={busyId === item.id} onClick={() => setProvTarget(item)} title="Atur Status Provisioning & URL VPS" className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-sky-700 cursor-pointer disabled:opacity-50">
                        <Server className="h-3 w-3" /> Server
                      </button>
                      <button type="button" disabled={busyId === item.id} onClick={() => setModuleTarget(item)} title="Atur Modul Aktif" className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-emerald-700 cursor-pointer disabled:opacity-50">
                        <Layers className="h-3 w-3" /> Modul
                      </button>
                      <button type="button" disabled={busyId === item.id} onClick={() => resetSeats(item.id)} title="Reset Slot Perangkat" className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-amber-700 cursor-pointer disabled:opacity-50">
                        <RotateCcw className="h-3 w-3" /> Reset Seat
                      </button>
                      <button type="button" disabled={busyId === item.id} onClick={() => renewLicense(item.id)} title="Perpanjang Masa Aktif +12 Bulan" className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-indigo-700 cursor-pointer disabled:opacity-50">
                        <RefreshCw className="h-3 w-3" /> +1 Thn
                      </button>
                      <button type="button" disabled={busyId === item.id} onClick={() => toggleStatus(item.id, item.status)} className="zc-neu-btn rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer disabled:opacity-50">
                        {item.status === "ACTIVE" ? "Tangguhkan" : "Aktifkan"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {moduleTarget && (
        <LicenseModulesModal token={token} license={moduleTarget} onClose={() => setModuleTarget(null)} onSaved={onReload} />
      )}
      {provTarget && (
        <LicenseProvisioningModal token={token} license={provTarget} onClose={() => setProvTarget(null)} onSaved={onReload} />
      )}
    </div>
  );
}
