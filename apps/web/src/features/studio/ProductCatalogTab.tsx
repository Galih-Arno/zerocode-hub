import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import type { Product } from "../catalog/CatalogView";

export function ProductCatalogTab({
  token,
  products,
  onProductsUpdated,
}: {
  token: string;
  products: Product[];
  onProductsUpdated: () => void;
}) {
  const [pSlug, setPSlug] = useState("");
  const [pName, setPName] = useState("");
  const [pCat, setPCat] = useState("EDTECH_SAAS");
  const [pTagline, setPTagline] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pDemo, setPDemo] = useState("");

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        slug: pSlug.toLowerCase().trim(),
        name: pName,
        category: pCat,
        tagline: pTagline,
        description: pDesc,
        demo_url: pDemo || null,
      }),
    });
    if (res.ok) {
      setPSlug(""); setPName(""); setPTagline(""); setPDesc(""); setPDemo("");
      onProductsUpdated();
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <form onSubmit={handleCreateProduct} className="lg:col-span-4 obsidian-card rounded-xl p-6 shadow-sm space-y-4 h-fit">
        <h3 className="font-extrabold text-base text-white">Tambah Produk Baru ke Katalog</h3>
        <input required placeholder="Slug unik (mis: rapor-smk)" value={pSlug} onChange={(e) => setPSlug(e.target.value)} className="w-full rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm" />
        <input required placeholder="Nama Produk Komersial" value={pName} onChange={(e) => setPName(e.target.value)} className="w-full rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm" />
        <select value={pCat} onChange={(e) => setPCat(e.target.value)} className="w-full rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm">
          <option value="EDTECH_SAAS">EDTECH_SAAS (Pendidikan & Sekolah)</option>
          <option value="POS_FNB">POS_FNB (Kasir Resto & Cafe)</option>
          <option value="POS_HOSPITALITY">POS_HOSPITALITY (Karaoke & Lounge)</option>
          <option value="ENTERPRISE_ERP">ENTERPRISE_ERP (Bisnis & Perusahaan)</option>
        </select>
        <input required placeholder="Tagline singkat produk" value={pTagline} onChange={(e) => setPTagline(e.target.value)} className="w-full rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm" />
        <textarea required rows={3} placeholder="Deskripsi nilai jual & fitur utama produk..." value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm" />
        <input placeholder="URL Live Demo (opsional)" value={pDemo} onChange={(e) => setPDemo(e.target.value)} className="w-full rounded-lg border-2 border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-3.5 py-2.5 text-sm" />
        <button type="submit" className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors">
          <Plus className="h-4 w-4" /> Publikasikan Produk
        </button>
      </form>

      <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4 h-fit">
        {products.map((prod) => (
          <div key={prod.id} className="obsidian-card rounded-xl p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">{prod.category}</span>
              <span className="font-mono-code text-xs text-slate-400">{prod.slug}</span>
            </div>
            <h4 className="text-lg font-extrabold text-white">{prod.name}</h4>
            <p className="text-xs font-semibold text-emerald-600">{prod.tagline}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{prod.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
