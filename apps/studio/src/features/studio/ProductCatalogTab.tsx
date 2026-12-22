import { notifyError } from "../../lib/notify";
import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Layers, CheckCircle2 } from "lucide-react";
import { readApiError } from "../../lib/api";
import { ProductFormEditor } from "./ProductFormEditor";
import { ProductAddonsManager } from "./ProductAddonsManager";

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
const isRoadmapProd = (p: Product) => p.category.toUpperCase().includes("ROADMAP") || ["netin", "klinikin", "sewain"].includes(p.slug.toLowerCase());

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
  const [saving, setSaving] = useState(false);

  const loadPlans = () => {
    fetch("/api/v1/plans").then((r) => r.json()).then((j) => { if (j.success) setPlans(j.data); }).catch((err) => console.warn("[ProductCatalogTab] fetch fallback:", err));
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
  };

  const openEdit = (p: Product) => {
    const pPlans = plans.filter((pl) => pl.product_slug === p.slug);
    setEditingId(p.id);
    setSlug(p.slug);
    setName(p.name);
    setCategory(p.category);
    setTagline(p.tagline);
    setDescription(p.description);
    setDemoUrl(p.demo_url || "");
    setPriceMonthly(String(Math.round(pPlans.find((pl) => pl.billing_cycle === "MONTHLY")?.price_idr || 0)));
    setPriceYearly(String(Math.round(pPlans.find((pl) => pl.billing_cycle === "YEARLY")?.price_idr || 0)));
    setMode("EDIT");
  };

  const syncTierPlans = async (prodSlug: string, mVal: string, yVal: string) => {
    const prefix = prodSlug.toUpperCase().replace(/[^A-Z0-9]/g, "-");
    const existing = plans.filter((pl) => pl.product_slug === prodSlug);
    const tiers = [
      { cycle: "MONTHLY", code: `${prefix}-MONTHLY`, label: "Langganan Bulanan", val: Number(mVal) || 0, popular: false },
      { cycle: "YEARLY", code: `${prefix}-YEARLY`, label: "Langganan Tahunan", val: Number(yVal) || 0, popular: true },
    ];
    for (const t of tiers) {
      const matched = existing.find((e) => e.billing_cycle === t.cycle);
      if (t.val > 0) {
        const res = await fetch("/api/v1/admin/plans", {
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
        if (!res.ok) notifyError(await readApiError(res, `Gagal menyimpan paket ${t.label}`));
      }
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (mode === "CREATE") {
        const res = await fetch("/api/v1/products", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            slug: slug.trim().toLowerCase(),
            name: name.trim(),
            category,
            tagline: tagline.trim(),
            description: description.trim(),
            demo_url: demoUrl.trim() || null,
          }),
        });
        if (!res.ok) {
          notifyError(await readApiError(res, "Gagal menambahkan produk"));
          return;
        }
        await syncTierPlans(slug.trim().toLowerCase(), priceMonthly, priceYearly);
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
          }),
        });
        if (!res.ok) {
          notifyError(await readApiError(res, "Gagal memperbarui produk"));
          return;
        }
        await syncTierPlans(slug, priceMonthly, priceYearly);
      }
      resetForm();
      loadPlans();
      onProductsUpdated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-extrabold text-lg text-slate-900">Katalog Produk &amp; Skema Langganan</h3>
          <p className="text-xs text-slate-600">Atur harga paket langganan Bulanan &amp; Tahunan untuk seluruh produk.</p>
        </div>
        {mode === "IDLE" && (
          <button
            onClick={() => { resetForm(); setMode("CREATE"); }}
            className="zc-neu-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Produk Baru
          </button>
        )}
      </div>

      {mode !== "IDLE" && (
        <ProductFormEditor
          mode={mode}
          slug={slug}
          onSlugChange={setSlug}
          name={name}
          onNameChange={setName}
          category={category}
          onCategoryChange={setCategory}
          tagline={tagline}
          onTaglineChange={setTagline}
          description={description}
          onDescriptionChange={setDescription}
          demoUrl={demoUrl}
          onDemoUrlChange={setDemoUrl}
          priceMonthly={priceMonthly}
          onPriceMonthlyChange={setPriceMonthly}
          priceYearly={priceYearly}
          onPriceYearlyChange={setPriceYearly}
          saving={saving}
          onCancel={resetForm}
          onSubmit={handleSave}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((p, idx) => {
          const pPlans = plans.filter((pl) => pl.product_slug === p.slug && (pl.billing_cycle === "MONTHLY" || pl.billing_cycle === "YEARLY"));
          const isSelected = mode === "EDIT" && editingId === p.id;
          return (
            <div key={p.id} style={{ animationDelay: `${idx * 65}ms` }} className={`zc-neu-card zc-neu-card-hover zc-neu-stagger rounded-3xl p-5 flex flex-col justify-between gap-4 ${isSelected ? "ring-2 ring-indigo-600" : ""}`}>
              <div>
                <div className="flex items-center justify-between">
                  <span className={`zc-neu-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold ${isRoadmapProd(p) ? "text-amber-800 bg-amber-100" : "text-indigo-600"}`}>
                    <Layers className="h-3 w-3" /> {p.category}
                  </span>
                  <span className="font-mono-code text-[11px] text-slate-500">{p.slug}</span>
                </div>
                <h4 className="mt-2.5 font-display font-extrabold text-base text-slate-900">{p.name}</h4>
                <p className="text-xs text-indigo-600 font-medium mt-0.5">{p.tagline}</p>
                <p className="text-xs text-slate-600 mt-2 line-clamp-2">{p.description}</p>
                <div className="mt-3 pt-2.5 border-t border-slate-300/60 space-y-1.5">
                  {pPlans.length > 0 ? pPlans.map((pl) => (
                    <div key={pl.id} className="zc-neu-inset flex items-center justify-between text-[11px] font-mono-code text-slate-700 rounded-xl px-2.5 py-1.5">
                      <span>{pl.billing_cycle === "MONTHLY" ? "Langganan Bulanan" : "Langganan Tahunan"}</span>
                      <span className="font-bold text-slate-900">{fmtRp(pl.price_idr)}</span>
                    </div>
                  )) : (
                    <span className={`text-[11px] font-semibold ${isRoadmapProd(p) ? "text-amber-800" : "text-amber-700"}`}>{isRoadmapProd(p) ? "Produk Roadmap (Daftar Minat)" : "Belum ada harga langganan"}</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => openEdit(p)}
                className={`w-full inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  isSelected ? "zc-neu-btn-primary text-white" : "zc-neu-btn text-slate-700 hover:text-indigo-600"
                }`}
              >
                {isSelected ? <><CheckCircle2 className="h-3.5 w-3.5" /> Sedang Diedit</> : <><Pencil className="h-3 w-3" /> Edit Detail &amp; Harga</>}
              </button>
            </div>
          );
        })}
      </div>
      <ProductAddonsManager token={token} products={products} />
    </div>
  );
}
