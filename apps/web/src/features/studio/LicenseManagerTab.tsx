import { useState, type FormEvent } from "react";
import { Plus, Search, CheckCircle2, Ban } from "lucide-react";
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
  const [licenseType, setLicenseType] = useState("SAAS_SUBSCRIPTION");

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

  const filteredLicenses = licenses.filter(
    (l) =>
      l.org.toLowerCase().includes(search.toLowerCase()) ||
      (l.key || "").toLowerCase().includes(search.toLowerCase()) ||
      l.product.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateLicense} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 obsidian-card rounded-xl p-5 shadow-sm">
        <input required placeholder="Nama Institusi / Klien" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm" />
        <input required type="email" placeholder="Email PIC Klien" value={picEmail} onChange={(e) => setPicEmail(e.target.value)} className="rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm" />
        <select value={productSlug} onChange={(e) => setProductSlug(e.target.value)} className="rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm">
          {products.map((p) => (
            <option key={p.id} value={p.slug}>{p.name}</option>
          ))}
        </select>
        <select value={licenseType} onChange={(e) => setLicenseType(e.target.value)} className="rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm">
          <option value="SAAS_SUBSCRIPTION">Langganan SaaS</option>
          <option value="PERPETUAL_ONPREMISE">Jual Putus (On-Premise)</option>
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors">
          <Plus className="h-4 w-4" /> Terbitkan Lisensi
        </button>
      </form>

      <div className="obsidian-card rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari klien, produk, atau serial key..."
              className="w-full rounded-xl border border-slate-800 pl-9 pr-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <span className="text-xs font-semibold text-slate-500">{filteredLicenses.length} lisensi ditampilkan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#090d16] text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Serial License Key</th>
                <th className="px-5 py-3.5">Institusi Klien</th>
                <th className="px-5 py-3.5">Produk</th>
                <th className="px-5 py-3.5">Skema</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Kontrol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLicenses.map((item) => (
                <tr key={item.id} className="hover:bg-[#090d16]/80 transition-colors">
                  <td className="px-5 py-3.5 font-mono-code text-xs font-bold text-slate-800">{item.key}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-100">{item.org}</td>
                  <td className="px-5 py-3.5 text-slate-300">{item.product}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{item.model}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      item.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                    }`}>
                      {item.status === "ACTIVE" ? <CheckCircle2 className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => toggleStatus(item.id, item.status)}
                      className="rounded-lg border border-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-100 transition-colors"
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
