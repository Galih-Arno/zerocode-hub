import { Plus, Trash2, Printer, Save, Building2 } from "lucide-react";
import type { InvoiceLineItem } from "./InvoiceA4Sheet";

export interface OrgOption {
  id: string;
  name: string;
  pic_email?: string;
  city?: string;
}

interface Props {
  orgs: OrgOption[];
  selectedOrgId: string;
  onSelectOrg: (id: string) => void;
  clientName: string;
  onClientNameChange: (v: string) => void;
  clientEmail: string;
  onClientEmailChange: (v: string) => void;
  clientAddress: string;
  onClientAddressChange: (v: string) => void;
  issueDate: string;
  onIssueDateChange: (v: string) => void;
  dueDate: string;
  onDueDateChange: (v: string) => void;
  status: "UNPAID" | "PAID";
  onStatusChange: (v: "UNPAID" | "PAID") => void;
  items: InvoiceLineItem[];
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<InvoiceLineItem>) => void;
  onRemoveItem: (id: string) => void;
  discount: number;
  onDiscountChange: (v: number) => void;
  notes: string;
  onNotesChange: (v: string) => void;
  saving: boolean;
  onSave: () => void;
}

export function InvoiceEditorForm(p: Props) {
  return (
    <div className="xl:col-span-5 zc-neu-card zc-neu-stagger rounded-3xl p-5 sm:p-6 space-y-5 print:hidden">
      <div className="border-b border-slate-300/60 pb-3">
        <h3 className="font-display font-extrabold text-base text-slate-900">Editor Invoice &amp; Penagihan</h3>
        <p className="text-xs text-slate-600">Lengkapi data klien dan rincian layanan untuk menerbitkan dokumen resmi.</p>
      </div>

      {p.orgs.length > 0 && (
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-indigo-600" /> Isi Otomatis dari Direktori Klien
          </label>
          <select
            value={p.selectedOrgId}
            onChange={(e) => p.onSelectOrg(e.target.value)}
            className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs text-slate-800"
          >
            <option value="">-- Pilih Klien Terdaftar atau Ketik Manual di Bawah --</option>
            {p.orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} {o.city ? `(${o.city})` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-3">
        <span className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
          1. Identitas Penerima Tagihan (Bill To)
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Nama Instansi / Usaha *</label>
            <input placeholder="Masukkan nama instansi atau usaha" value={p.clientName} onChange={(e) => p.onClientNameChange(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Email PIC *</label>
            <input type="email" placeholder="Masukkan alamat email aktif" value={p.clientEmail} onChange={(e) => p.onClientEmailChange(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">Alamat / Kota Klien</label>
          <input placeholder="Masukkan alamat atau kota klien" value={p.clientAddress} onChange={(e) => p.onClientAddressChange(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs" />
        </div>
      </div>

      <div className="space-y-3 border-t border-slate-300/60 pt-4">
        <span className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
          2. Tanggal &amp; Status Dokumen
        </span>
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tgl Terbit</label>
            <input type="date" value={p.issueDate} onChange={(e) => p.onIssueDateChange(e.target.value)} className="zc-neu-inset w-full rounded-xl px-2.5 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Jatuh Tempo</label>
            <input type="date" value={p.dueDate} onChange={(e) => p.onDueDateChange(e.target.value)} className="zc-neu-inset w-full rounded-xl px-2.5 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Status</label>
            <select value={p.status} onChange={(e) => p.onStatusChange(e.target.value as "UNPAID" | "PAID")} className="zc-neu-inset w-full rounded-xl px-2.5 py-2 text-xs font-semibold">
              <option value="UNPAID">BELUM LUNAS</option>
              <option value="PAID">LUNAS (PAID)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-300/60 pt-4">
        <div className="flex items-center justify-between">
          <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
            3. Rincian Item Layanan &amp; Lisensi
          </span>
          <button type="button" onClick={p.onAddItem} className="zc-neu-btn inline-flex items-center gap-1 rounded-xl text-indigo-700 px-2.5 py-1 text-[11px] font-bold cursor-pointer">
            <Plus className="h-3 w-3" /> Tambah Baris
          </button>
        </div>

        <div className="space-y-2.5">
          {p.items.map((it, idx) => (
            <div key={it.id} className="zc-neu-inset rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code text-[10px] font-bold text-slate-500">ITEM #{idx + 1}</span>
                {p.items.length > 1 && (
                  <button type="button" onClick={() => p.onRemoveItem(it.id)} className="text-slate-500 hover:text-rose-600 cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <input placeholder="Deskripsi layanan atau lisensi..." value={it.description} onChange={(e) => p.onUpdateItem(it.id, { description: e.target.value })} className="zc-neu-inset w-full rounded-lg px-3 py-1.5 text-xs" />
              <div className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-4">
                  <label className="block text-[10px] text-slate-600 mb-0.5">Qty / Unit</label>
                  <input type="number" min="1" value={it.qty} onChange={(e) => p.onUpdateItem(it.id, { qty: Math.max(1, Number(e.target.value) || 1) })} className="zc-neu-inset w-full rounded-lg px-2.5 py-1.5 text-xs" />
                </div>
                <div className="col-span-8">
                  <label className="block text-[10px] text-slate-600 mb-0.5">Harga Satuan (Rp)</label>
                  <input type="number" min="0" step="1000" value={it.unitPrice} onChange={(e) => p.onUpdateItem(it.id, { unitPrice: Math.max(0, Number(e.target.value) || 0) })} className="zc-neu-inset w-full rounded-lg px-2.5 py-1.5 text-xs" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Potongan / Diskon (Rp)</label>
            <input type="number" min="0" step="1000" value={p.discount} onChange={(e) => p.onDiscountChange(Math.max(0, Number(e.target.value) || 0))} className="zc-neu-inset w-full rounded-xl px-3 py-1.5 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Catatan Kaki Dokumen</label>
            <input value={p.notes} onChange={(e) => p.onNotesChange(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-1.5 text-xs" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 pt-2 border-t border-slate-300/60">
        <button type="button" disabled={p.saving || !p.clientName.trim()} onClick={p.onSave} className="zc-neu-btn-primary flex-1 inline-flex items-center justify-center gap-2 rounded-full font-bold py-2.5 px-4 text-xs cursor-pointer">
          <Save className="h-3.5 w-3.5" /> {p.saving ? "Menyimpan..." : "Terbitkan & Simpan Invoice"}
        </button>
        <button type="button" onClick={() => window.print()} className="zc-neu-btn inline-flex items-center justify-center gap-1.5 rounded-full font-bold py-2.5 px-4 text-xs text-slate-800 cursor-pointer">
          <Printer className="h-3.5 w-3.5" /> Cetak PDF
        </button>
      </div>
    </div>
  );
}
