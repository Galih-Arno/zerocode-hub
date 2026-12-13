import { readApiError } from "../../lib/api";
import { useState, type FormEvent } from "react";
import { Plus, Search, CheckCircle2, Ban, RefreshCw, Copy, Check } from "lucide-react";
import type { Product } from "../catalog/CatalogView";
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
  const [productSlug, setProductSlug] = useState("raporin");
  const [licenseType, setLicenseType] = useState("YEARLY");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreateLicense = async (e: FormEvent) => {
    e.preventDefault();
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
    if (res.ok) {
      setOrgName("");
      setPicEmail("");
      onReload();
    }
  };

  const toggleStatus = async (id: string, current: string) => {
    const next = current === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    await fetch(`/api/v1/licenses/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: next }),
    });
    onReload();
  };

  const renewLicense = async (id: string) => {
    await fetch(`/api/v1/licenses/${id}/renew`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ months: 12 }),
    });
    onReload();
  };

  const copyKey = (id: string, key: string) => {
    navigator.clipboard.writeText(key);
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
      <form onSubmit={handleCreateLicense} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 ag-card rounded-2xl p-5">
        <input required placeholder="Nama Institusi / Klien" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm" />
        <input required type="email" placeholder="Email PIC Klien" value={picEmail} onChange={(e) => setPicEmail(e.target.value)} className="rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm" />
        <select value={productSlug} onChange={(e) => setProductSlug(e.target.value)} className="rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm">
          {products.map((p) => (
            <option key={p.id} value={p.slug}>{p.name}</option>
          ))}
        </select>
        <select value={licenseType} onChange={(e) => setLicenseType(e.target.value)} className="rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm">
          <option value="MONTHLY">Langganan Bulanan (1 Bulan)</option>
          <option value="YEARLY">Langganan Tahunan (1 Tahun)</option>
          <option value="PERPETUAL">Jual Putus (Permanen)</option>
        </select>
        <button type="submit" className="ag-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-600">
          <Plus className="h-4 w-4" /> Terbitkan Lisensi
        </button>
      </form>

      <div className="ag-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari klien, produk, atau serial key..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <span className="font-mono-code text-xs font-semibold text-slate-500">{filteredLicenses.length} lisensi ditampilkan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Serial License Key</th>
                <th className="px-5 py-3.5">Institusi Klien</th>
                <th className="px-5 py-3.5">Produk &amp; Skema</th>
                <th className="px-5 py-3.5">Masa Aktif</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Kontrol Siklus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLicenses.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="inline-flex items-center gap-2 font-mono-code text-xs font-bold text-slate-900">
                      <span>{item.key}</span>
                      <button
                        type="button"
                        onClick={() => copyKey(item.id, item.key)}
                        title="Salin Serial Key"
                        className="rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:border-indigo-300 hover:text-indigo-600"
                      >
                        {copiedId === item.id ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{item.org}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-800">{item.product}</p>
                    <p className="font-mono-code text-[11px] text-slate-500">{item.model}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono-code text-xs text-slate-600">
                    {item.valid_until ? new Date(item.valid_until).toLocaleDateString("id-ID") : "PERMANEN"}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      item.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
                    }`}>
                      {item.status === "ACTIVE" ? <CheckCircle2 className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button
                      onClick={() => renewLicense(item.id)}
                      title="Perpanjang Masa Aktif +12 Bulan"
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors"
                    >
                      <RefreshCw className="h-3 w-3" /> +1 Thn
                    </button>
                    <button
                      onClick={() => toggleStatus(item.id, item.status)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      {item.status === "ACTIVE" ? "Tangguhkan" : "Aktifkan"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
