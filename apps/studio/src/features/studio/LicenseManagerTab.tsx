import { useState, type FormEvent } from "react";
import { Plus, Search, CheckCircle2, Ban, RefreshCw, Copy, Check, RotateCcw, Layers } from "lucide-react";
import type { Product } from "../catalog/CatalogView";
import { LicenseModulesModal } from "./LicenseModulesModal";
import { readApiError } from "../../lib/api";
import type { LicenseRow } from "./types";

export function LicenseManagerTab({
  token,
  products,
  licenses,
  onReload,
}: {
  token: string;
  products: Product[];
  licenses: LicenseRow[];
  onReload: () => void;
}) {
  const [search, setSearch] = useState("");
  const [orgName, setOrgName] = useState("");
  const [picEmail, setPicEmail] = useState("");
  const [productSlug, setProductSlug] = useState("skola");
  const [licenseType, setLicenseType] = useState("YEARLY");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [moduleTarget, setModuleTarget] = useState<LicenseRow | null>(null);
  const [actionError, setActionError] = useState("");

  const handleCreateLicense = async (e: FormEvent) => {
    e.preventDefault();
    setActionError("");
    const res = await fetch("/api/v1/licenses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        org_name: orgName,
        pic_email: picEmail,
        product_slug: productSlug,
        license_model: licenseType,
      }),
    });
    if (!res.ok) {
      setActionError(await readApiError(res, "Gagal menerbitkan lisensi baru"));
      return;
    }
    setOrgName("");
    setPicEmail("");
    onReload();
  };

  const toggleStatus = async (id: string, current: string) => {
    setActionError("");
    const next = current === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    const res = await fetch(`/api/v1/licenses/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      setActionError(await readApiError(res, "Gagal mengubah status lisensi"));
      return;
    }
    onReload();
  };

  const renewLicense = async (id: string) => {
    setActionError("");
    const res = await fetch(`/api/v1/licenses/${id}/renew`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ months: 12 }),
    });
    if (!res.ok) {
      setActionError(await readApiError(res, "Gagal memperpanjang masa aktif lisensi"));
      return;
    }
    onReload();
  };

  const resetSeats = async (id: string) => {
    setActionError("");
    const res = await fetch(`/api/v1/licenses/${id}/reset-seats`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setActionError(await readApiError(res, "Gagal mereset slot perangkat"));
      return;
    }
    onReload();
  };

  const copyKey = (id: string, key: string) => {
    navigator.clipboard.writeText(key).catch(() => undefined);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const filteredLicenses = licenses.filter(
    (l) =>
      l.org.toLowerCase().includes(search.toLowerCase()) ||
      (l.key || "").toLowerCase().includes(search.toLowerCase()) ||
      l.product.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {actionError && (
        <div className="rounded-2xl border-2 border-rose-600 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">{actionError}</div>
      )}
      <form onSubmit={handleCreateLicense} className="zc-neu-card zc-neu-stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-5 rounded-3xl p-5">
        <input required placeholder="Nama Institusi / Klien" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="zc-neu-inset rounded-xl text-slate-900 px-3.5 py-2.5 text-sm" />
        <input required type="email" placeholder="Email PIC Klien" value={picEmail} onChange={(e) => setPicEmail(e.target.value)} className="zc-neu-inset rounded-xl text-slate-900 px-3.5 py-2.5 text-sm" />
        <select value={productSlug} onChange={(e) => setProductSlug(e.target.value)} className="zc-neu-inset rounded-xl text-slate-900 px-3.5 py-2.5 text-sm">
          {products.map((p) => (
            <option key={p.id} value={p.slug}>{p.name}</option>
          ))}
        </select>
        <select value={licenseType} onChange={(e) => setLicenseType(e.target.value)} className="zc-neu-inset rounded-xl text-slate-900 px-3.5 py-2.5 text-sm">
          <option value="MONTHLY">Bulanan (1 Bln)</option>
          <option value="YEARLY">Tahunan (1 Thn)</option>
                  </select>
        <button type="submit" className="zc-neu-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold cursor-pointer">
          <Plus className="h-4 w-4" /> Terbitkan Lisensi
        </button>
      </form>

      <div className="zc-neu-card zc-neu-stagger rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-slate-300/60 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari klien, produk, atau serial key..."
              className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900"
            />
          </div>
          <span className="zc-neu-pill rounded-full px-3 py-1 font-mono-code text-xs font-semibold text-slate-600">{filteredLicenses.length} lisensi ditampilkan</span>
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
              {filteredLicenses.map((item) => (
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
                  </td>
                  <td className="px-5 py-3.5 font-mono-code text-xs font-bold text-slate-700">
                    {item.used_seats ?? 0} / {item.max_seats ?? 1}
                  </td>
                  <td className="px-5 py-3.5 font-mono-code text-xs text-slate-600">
                    {item.valid_until ? new Date(item.valid_until).toLocaleDateString("id-ID") : "Belum diatur"}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`zc-neu-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      item.status === "ACTIVE" ? "text-emerald-700" : "text-rose-700"
                    }`}>
                      {item.status === "ACTIVE" ? <CheckCircle2 className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-1.5">
                    <button type="button" onClick={() => setModuleTarget(item)} title="Atur Modul Aktif" className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-emerald-700 cursor-pointer">
                      <Layers className="h-3 w-3" /> Modul
                    </button>
                    <button type="button" onClick={() => resetSeats(item.id)} title="Reset Slot Perangkat" className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-amber-700 cursor-pointer">
                      <RotateCcw className="h-3 w-3" /> Reset Seat
                    </button>
                    <button type="button" onClick={() => renewLicense(item.id)} title="Perpanjang Masa Aktif +12 Bulan" className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-indigo-700 cursor-pointer">
                      <RefreshCw className="h-3 w-3" /> +1 Thn
                    </button>
                    <button type="button" onClick={() => toggleStatus(item.id, item.status)} className="zc-neu-btn rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                      {item.status === "ACTIVE" ? "Tangguhkan" : "Aktifkan"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {moduleTarget && (
        <LicenseModulesModal token={token} license={moduleTarget} onClose={() => setModuleTarget(null)} onSaved={onReload} />
      )}
    </div>
  );
}
