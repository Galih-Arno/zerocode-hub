import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Save, X, Layers, CheckCircle2 } from "lucide-react";

interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  demo_url?: string | null;
}

interface ProductPlan {
  id: string;
  product_slug: string;
  plan_code: string;
  name: string;
  billing_cycle: string;
  price_idr: number;
  is_popular: boolean;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function ProductCatalogTab({
  token,
  products,
  onProductsUpdated,
}: {
  token: string;
  products: Product[];
  onProductsUpdated: () => void;
}) {
  const [plans, setPlans] = useState<ProductPlan[]>([]);
  const [mode, setMode] = useState<"IDLE" | "CREATE" | "EDIT">("IDLE");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("EDTECH");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [priceMonthly, setPriceMonthly] = useState("150000");
  const [priceYearly, setPriceYearly] = useState("1500000");
  const [priceOnetime, setPriceOnetime] = useState("3500000");
  const [saving, setSaving] = useState(false);

  const loadPlans = () => {
    fetch("/api/v1/plans")
      .then((r) => r.json())
      .then((j) => { if (j.success) setPlans(j.data); })
      .catch(() => {});
  };

  useEffect(() => { loadPlans(); }, []);

  const resetForm = () => {
    setMode("IDLE");
    setEditingId(null);
    setSlug("");
    setName("");
    setCategory("EDTECH");
    setTagline("");
    setDescription("");
    setDemoUrl("");
    setPriceMonthly("150000");
    setPriceYearly("1500000");
    setPriceOnetime("3500000");
  };

  const openCreate = () => {
    resetForm();
    setMode("CREATE");
  };

  const openEdit = (p: Product) => {
    const pPlans = plans.filter((pl) => pl.product_slug === p.slug);
    const m = pPlans.find((pl) => pl.billing_cycle === "MONTHLY");
    const y = pPlans.find((pl) => pl.billing_cycle === "YEARLY");
    const o = pPlans.find((pl) => pl.billing_cycle === "ONE_TIME");
    setEditingId(p.id);
    setSlug(p.slug);
    setName(p.name);
    setCategory(p.category);
    setTagline(p.tagline);
    setDescription(p.description);
    setDemoUrl(p.demo_url || "");
    setPriceMonthly(m ? String(Math.round(m.price_idr)) : "0");
    setPriceYearly(y ? String(Math.round(y.price_idr)) : "0");
    setPriceOnetime(o ? String(Math.round(o.price_idr)) : "0");
    setMode("EDIT");
  };

  const syncTierPlans = async (prodSlug: string, mVal: string, yVal: string, oVal: string) => {
    const prefix = prodSlug.toUpperCase().replace(/[^A-Z0-9]/g, "-");
    const existing = plans.filter((pl) => pl.product_slug === prodSlug);
    const tiers = [
      { cycle: "MONTHLY", code: `${prefix}-MONTHLY`, label: "Langganan Bulanan", val: Number(mVal) || 0, popular: false },
      { cycle: "YEARLY", code: `${prefix}-YEARLY`, label: "Langganan Tahunan", val: Number(yVal) || 0, popular: true },
      { cycle: "ONE_TIME", code: `${prefix}-ONETIME`, label: "Jual Putus (Lisensi Permanen)", val: Number(oVal) || 0, popular: false },
    ];

    for (const t of tiers) {
      const matched = existing.find((e) => e.billing_cycle === t.cycle);
      if (t.val > 0) {
        await fetch("/api/v1/admin/plans", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            product_slug: prodSlug,
            plan_code: matched ? matched.plan_code : t.code,
            name: matched ? matched.name : t.label,
            billing_cycle: t.cycle,
            price_idr: t.val,
            is_popular: t.popular,
          }),
        });
      } else if (matched) {
        await fetch(`/api/v1/admin/plans/${matched.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    }
    loadPlans();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (mode === "CREATE") {
      const cleanSlug = slug.trim().toLowerCase();
      const res = await fetch("/api/v1/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          slug: cleanSlug,
          name: name.trim(),
          category,
          tagline: tagline.trim(),
          description: description.trim(),
          demo_url: demoUrl.trim() || null,
        }),
      });
      if (res.ok) {
        await syncTierPlans(cleanSlug, priceMonthly, priceYearly, priceOnetime);
        resetForm();
        onProductsUpdated();
      }
    } else if (mode === "EDIT" && editingId) {
      const res = await fetch(`/api/v1/products/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: name.trim(),
          category,
          tagline: tagline.trim(),
          description: description.trim(),
          demo_url: demoUrl.trim() || null,
          is_active: true,
        }),
      });
      if (res.ok) {
        await syncTierPlans(slug, priceMonthly, priceYearly, priceOnetime);
        resetForm();
        onProductsUpdated();
      }
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Aksi Tanpa Modal */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-4">
        <div>
          <h3 className="font-display font-extrabold text-base text-slate-950">Katalog Produk &amp; Pengaturan Skema Harga</h3>
          <p className="text-xs text-slate-500">Klik Edit pada kartu produk untuk mengubah detail &amp; harga langsung di bawah tanpa popup modal.</p>
        </div>
        {mode === "IDLE" ? (
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 hover:bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Produk Baru
          </button>
        ) : (
          <button
            onClick={resetForm}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700"
          >
            <X className="h-3.5 w-3.5" /> Tutup Form Editor
          </button>
        )}
      </div>

      {/* Inline Full-Width Form Editor (Muncul tanpa menutupi layar) */}
      {mode !== "IDLE" && (
        <form onSubmit={handleSubmit} className="bg-white border-2 border-indigo-600/30 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="font-mono-code text-xs font-bold uppercase tracking-wider text-indigo-700">
              {mode === "CREATE" ? "+ TAMBAH PRODUK & SKEMA HARGA BARU" : `EDIT PRODUK & HARGA — ${name}`}
            </span>
            <button type="button" onClick={resetForm} className="text-slate-400 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Slug Produk</label>
              <input
                required
                disabled={mode === "EDIT"}
                placeholder="mis: rapor-sekolah"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-xl border border-slate-200 disabled:bg-slate-100 px-3 py-2 text-xs font-mono-code"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Produk Komersial</label>
              <input
                required
                placeholder="Nama Produk"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="EDTECH">EDTECH</option>
                <option value="POS_FNB">POS_FNB</option>
                <option value="POS_HOSPITALITY">POS_HOSPITALITY</option>
                <option value="ENTERPRISE_ERP">ENTERPRISE_ERP</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">URL Live Demo (Opsional)</label>
              <input
                placeholder="Kosong = Mode Maintenance"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div className="md:col-span-5">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tagline Singkat</label>
              <input
                required
                placeholder="Tagline utama produk"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="md:col-span-7">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Deskripsi Lengkap</label>
              <input
                required
                placeholder="Deskripsi fitur & keunggulan utama..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Harga Bulanan (Rp)</label>
                <input type="number" min="0" step="1000" value={priceMonthly} onChange={(e) => setPriceMonthly(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Harga Tahunan (Rp)</label>
                <input type="number" min="0" step="1000" value={priceYearly} onChange={(e) => setPriceYearly(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Harga Jual Putus (Rp)</label>
                <input type="number" min="0" step="1000" value={priceOnetime} onChange={(e) => setPriceOnetime(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={resetForm} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100">
                Batal
              </button>
              <button disabled={saving} type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-bold text-white shadow-sm">
                <Save className="h-3.5 w-3.5" /> {saving ? "Menyimpan..." : "Simpan Produk & Harga"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Grid Kartu Produk Lapang 4 Kolom */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((p) => {
          const pPlans = plans.filter((pl) => pl.product_slug === p.slug);
          const isSelected = mode === "EDIT" && editingId === p.id;
          return (
            <div
              key={p.id}
              className={`ag-card rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${
                isSelected ? "ring-2 ring-indigo-600 bg-indigo-50/20" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-indigo-600">
                    <Layers className="h-3 w-3" /> {p.category}
                  </span>
                  <span className="font-mono-code text-[11px] text-slate-400">{p.slug}</span>
                </div>
                <h4 className="mt-2.5 font-display font-extrabold text-base text-slate-950">{p.name}</h4>
                <p className="text-xs text-indigo-600 font-medium mt-0.5">{p.tagline}</p>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">{p.description}</p>

                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1">
                  {pPlans.length > 0 ? pPlans.map((pl) => (
                    <div key={pl.id} className="flex items-center justify-between text-[11px] font-mono-code text-slate-700 bg-slate-50 rounded-lg px-2.5 py-1">
                      <span>{pl.billing_cycle === "MONTHLY" ? "Bulanan" : pl.billing_cycle === "YEARLY" ? "Tahunan" : "Jual Putus"}</span>
                      <span className="font-bold text-slate-950">{fmtRp(pl.price_idr)}</span>
                    </div>
                  )) : (
                    <span className="text-[11px] text-amber-600">Belum ada harga diatur</span>
                  )}
                </div>
              </div>

              <button
                onClick={() => openEdit(p)}
                className={`w-full inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  isSelected
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-white hover:text-indigo-600"
                }`}
              >
                {isSelected ? <><CheckCircle2 className="h-3.5 w-3.5" /> Sedang Diedit</> : <><Pencil className="h-3 w-3" /> Edit Detail &amp; Harga</>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
