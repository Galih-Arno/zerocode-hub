import type { FormEvent } from "react";
import { Save, X } from "lucide-react";

interface Props {
  mode: "CREATE" | "EDIT";
  slug: string;
  onSlugChange: (v: string) => void;
  name: string;
  onNameChange: (v: string) => void;
  category: string;
  onCategoryChange: (v: string) => void;
  tagline: string;
  onTaglineChange: (v: string) => void;
  description: string;
  onDescriptionChange: (v: string) => void;
  demoUrl: string;
  onDemoUrlChange: (v: string) => void;
  priceMonthly: string;
  onPriceMonthlyChange: (v: string) => void;
  priceYearly: string;
  onPriceYearlyChange: (v: string) => void;
  priceOnetime: string;
  onPriceOnetimeChange: (v: string) => void;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function ProductFormEditor(p: Props) {
  return (
    <form onSubmit={p.onSubmit} className="bg-white border-2 border-indigo-600/30 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <span className="font-mono-code text-xs font-bold uppercase tracking-wider text-indigo-700">
          {p.mode === "CREATE" ? "+ TAMBAH PRODUK & SKEMA HARGA BARU" : `EDIT PRODUK & HARGA — ${p.name}`}
        </span>
        <button type="button" onClick={p.onCancel} className="text-slate-400 hover:text-slate-700">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Slug Produk</label>
          <input required disabled={p.mode === "EDIT"} placeholder="mis: rapor-sekolah" value={p.slug} onChange={(e) => p.onSlugChange(e.target.value)} className="w-full rounded-xl border border-slate-200 disabled:bg-slate-100 px-3 py-2 text-xs font-mono-code" />
        </div>
        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Produk Komersial</label>
          <input required placeholder="Nama Produk" value={p.name} onChange={(e) => p.onNameChange(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>
        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Kategori</label>
          <select value={p.category} onChange={(e) => p.onCategoryChange(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
            <option value="EDTECH">EDTECH</option>
            <option value="POS_FNB">POS_FNB</option>
            <option value="POS_HOSPITALITY">POS_HOSPITALITY</option>
            <option value="ENTERPRISE_ERP">ENTERPRISE_ERP</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">URL Live Demo (Opsional)</label>
          <input placeholder="Kosong = Mode Maintenance" value={p.demoUrl} onChange={(e) => p.onDemoUrlChange(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>

        <div className="md:col-span-5">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tagline Singkat</label>
          <input required placeholder="Tagline utama produk" value={p.tagline} onChange={(e) => p.onTaglineChange(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>
        <div className="md:col-span-7">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Deskripsi Lengkap</label>
          <input required placeholder="Deskripsi fitur & keunggulan utama..." value={p.description} onChange={(e) => p.onDescriptionChange(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Harga Bulanan (Rp)</label>
            <input type="number" min="0" step="1000" value={p.priceMonthly} onChange={(e) => p.onPriceMonthlyChange(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Harga Tahunan (Rp)</label>
            <input type="number" min="0" step="1000" value={p.priceYearly} onChange={(e) => p.onPriceYearlyChange(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Harga Jual Putus (Rp)</label>
            <input type="number" min="0" step="1000" value={p.priceOnetime} onChange={(e) => p.onPriceOnetimeChange(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button type="button" onClick={p.onCancel} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100">
            Batal
          </button>
          <button disabled={p.saving} type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-bold text-white shadow-sm">
            <Save className="h-3.5 w-3.5" /> {p.saving ? "Menyimpan..." : "Simpan Produk & Harga"}
          </button>
        </div>
      </div>
    </form>
  );
}
