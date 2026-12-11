import { useState, type FormEvent } from "react";
import { Plus, Pencil, X, Save } from "lucide-react";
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
  const [pCat, setPCat] = useState("EDTECH");
  const [pTagline, setPTagline] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pDemo, setPDemo] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);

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

  const handleUpdateProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch(`/api/v1/products/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: editing.name,
        category: editing.category,
        tagline: editing.tagline,
        description: editing.description,
        demo_url: editing.demo_url || null,
        is_active: true,
      }),
    });
    if (res.ok) {
      setEditing(null);
      onProductsUpdated();
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <form onSubmit={handleCreateProduct} className="lg:col-span-4 ag-card rounded-2xl p-6 space-y-4 h-fit">
        <h3 className="font-display font-extrabold text-base text-slate-950">Tambah Produk Baru ke Katalog</h3>
        <input required placeholder="Slug unik (mis: rapor-smk)" value={pSlug} onChange={(e) => setPSlug(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm" />
        <input required placeholder="Nama Produk Komersial" value={pName} onChange={(e) => setPName(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm" />
        <select value={pCat} onChange={(e) => setPCat(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm">
          <option value="EDTECH">EDTECH (Pendidikan &amp; Sekolah)</option>
          <option value="POS_FNB">POS_FNB (Kasir Resto &amp; Cafe)</option>
          <option value="POS_HOSPITALITY">POS_HOSPITALITY (Karaoke &amp; Lounge)</option>
          <option value="ENTERPRISE_ERP">ENTERPRISE_ERP (Bisnis &amp; Perusahaan)</option>
        </select>
        <input required placeholder="Tagline singkat produk" value={pTagline} onChange={(e) => setPTagline(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm" />
        <textarea required rows={3} placeholder="Deskripsi nilai jual & fitur utama produk..." value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm" />
        <input placeholder="URL Live Demo (opsional)" value={pDemo} onChange={(e) => setPDemo(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm" />
        <button type="submit" className="ag-btn w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-950 py-3 text-sm font-bold text-white hover:bg-indigo-600">
          <Plus className="h-4 w-4" /> Publikasikan Produk
        </button>
      </form>

      <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4 h-fit">
        {products.map((prod) => (
          <div key={prod.id} className="ag-card rounded-2xl p-5 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-mono-code text-[11px] font-bold text-indigo-700">{prod.category}</span>
                <span className="font-mono-code text-xs text-slate-400">{prod.slug}</span>
              </div>
              <h4 className="font-display text-lg font-extrabold text-slate-950">{prod.name}</h4>
              <p className="text-xs font-semibold text-indigo-600">{prod.tagline}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{prod.description}</p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setEditing(prod)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-white hover:text-indigo-600"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit Detail
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-xs p-4">
          <form onSubmit={handleUpdateProduct} className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-extrabold text-slate-950">Edit Produk: {editing.slug}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            <input required value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            <input required value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            <textarea required rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            <input placeholder="URL Live Demo" value={editing.demo_url || ""} onChange={(e) => setEditing({ ...editing, demo_url: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Batal</button>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-600">
                <Save className="h-3.5 w-3.5" /> Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
