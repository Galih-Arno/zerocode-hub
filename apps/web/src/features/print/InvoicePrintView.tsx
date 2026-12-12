import { readApiError } from "../../lib/api";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Printer, Save, Building2, FileText, CheckCircle2 } from "lucide-react";
import { InvoiceA4Sheet, type InvoiceLineItem } from "./InvoiceA4Sheet";
import type { InvoiceDraftContext } from "../studio/types";
export type { InvoiceDraftContext };

interface SavedInvoice {
  id: string;
  invoice_number: string;
  org: string;
  transaction_type: string;
  total_amount: number;
  status: string;
}

interface OrgOption {
  id: string;
  name: string;
  pic_email?: string;
  city?: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function InvoicePrintView({
  token = localStorage.getItem("zc_admin_token") || "",
  defaultProduct = "Raporin",
  draftContext = null,
  onLicenseProvisioned,
}: {
  token?: string;
  defaultProduct?: string;
  draftContext?: InvoiceDraftContext | null;
  onLicenseProvisioned?: () => void | Promise<void>;
}) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const dueIso = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const [orgs, setOrgs] = useState<OrgOption[]>([]);
  const [history, setHistory] = useState<SavedInvoice[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState("");

  const [clientName, setClientName] = useState("SEKOLAH MITRA");
  const [clientEmail, setClientEmail] = useState("admin@smkpgripasirsakti.sch.id");
  const [clientAddress, setClientAddress] = useState("Lampung Timur, Lampung");
  const [issueDate, setIssueDate] = useState(todayIso);
  const [dueDate, setDueDate] = useState(dueIso);
  const [status, setStatus] = useState<"UNPAID" | "PAID">("UNPAID");
  const [discount, setDiscount] = useState<number>(0);
  const [notes, setNotes] = useState(
    "Serial aktivasi resmi & akses portal pelanggan diterbitkan otomatis setelah pembayaran terverifikasi."
  );

  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: "1",
      description: `Lisensi Resmi ${defaultProduct} — Paket Tahunan + Dukungan SLA`,
      qty: 1,
      unitPrice: 1750000,
    },
  ]);

  const [saving, setSaving] = useState(false);
  const [savedNumber, setSavedNumber] = useState<string | null>(null);

  useEffect(() => {
    if (defaultProduct) {
      setItems((prev) =>
        prev.length === 1
          ? [{ ...prev[0], description: `Lisensi Resmi ${defaultProduct} — Paket Tahunan + Dukungan SLA` }]
          : prev
      );
    }
  }, [defaultProduct]);

  useEffect(() => {
    if (!draftContext) return;
    if (draftContext.orgName) setClientName(draftContext.orgName);
    if (draftContext.picEmail) setClientEmail(draftContext.picEmail);
    if (draftContext.productName) {
      setItems([
        {
          id: String(Date.now()),
          description: `Lisensi Resmi ${draftContext.productName}`,
          qty: 1,
          unitPrice: 1750000,
        },
      ]);
    }
  }, [draftContext]);

  const loadData = () => {
    fetch("/api/v1/invoices", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((j) => { if (j.success && Array.isArray(j.data)) setHistory(j.data); })
      .catch(() => {});

    fetch("/api/v1/organizations", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((j) => { if (j.success && Array.isArray(j.data)) setOrgs(j.data); })
      .catch(() => {});
  };

  useEffect(() => { loadData(); }, [token]);

  const handleSelectOrg = (orgId: string) => {
    setSelectedOrgId(orgId);
    const found = orgs.find((o) => o.id === orgId);
    if (found) {
      setClientName(found.name);
      if (found.pic_email) setClientEmail(found.pic_email);
      if (found.city) setClientAddress(found.city);
    }
  };

  const subtotal = useMemo(
    () => items.reduce((acc, it) => acc + Math.max(0, it.qty) * Math.max(0, it.unitPrice), 0),
    [items]
  );
  const grandTotal = Math.max(0, subtotal - Math.max(0, discount));

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: "Layanan Setup, Migrasi Data & Pelatihan Admin", qty: 1, unitPrice: 500000 },
    ]);
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSaveInvoice = async () => {
    if (!clientName.trim() || saving) return;
    setSaving(true);
    try {
      const summaryProduct = items.map((i) => `${i.description} (${i.qty}x)`).join("; ");
      const res = await fetch("/api/v1/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          org_name: clientName.trim(),
          pic_email: clientEmail.trim(),
          product_slug: draftContext?.productSlug || "raporin",
          transaction_type: "YEARLY",
          description: summaryProduct.slice(0, 180),
          total_amount: grandTotal,
          due_days: 7,
          status,
          payment_method: status === "PAID" ? "TRANSFER_BANK" : undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        alert(await readApiError(res, "Gagal menerbitkan invoice"));
        return;
      }
      setSavedNumber(json.data?.invoice_number || "INV-TERBIT");
      setClientName("");
      setClientEmail("");
      loadData();
      if (onLicenseProvisioned) await onLicenseProvisioned();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs print:hidden">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-display font-extrabold text-base text-slate-950">Editor Invoice &amp; Penagihan</h3>
            <p className="text-xs text-slate-500">Lengkapi data klien dan rincian layanan untuk menerbitkan dokumen resmi.</p>
          </div>

          {orgs.length > 0 && (
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-indigo-600" /> Isi Otomatis dari Direktori Klien
              </label>
              <select
                value={selectedOrgId}
                onChange={(e) => handleSelectOrg(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:border-indigo-600 focus:bg-white focus:outline-none"
              >
                <option value="">-- Pilih Klien Terdaftar atau Ketik Manual di Bawah --</option>
                {orgs.map((o) => (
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
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Instansi / Usaha *</label>
                <input value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email PIC *</label>
                <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Alamat / Kota Klien</label>
              <input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none" />
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <span className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              2. Tanggal &amp; Status Dokumen
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tgl Terbit</label>
                <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Jatuh Tempo</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as "UNPAID" | "PAID")} className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold">
                  <option value="UNPAID">BELUM LUNAS</option>
                  <option value="PAID">LUNAS (PAID)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                3. Rincian Item Layanan &amp; Lisensi
              </span>
              <button type="button" onClick={addItem} className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1 text-[11px] font-bold">
                <Plus className="h-3 w-3" /> Tambah Baris
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((it, idx) => (
                <div key={it.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[10px] font-bold text-slate-400">ITEM #{idx + 1}</span>
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(it.id)} className="text-slate-400 hover:text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input placeholder="Deskripsi layanan atau lisensi..." value={it.description} onChange={(e) => updateItem(it.id, { description: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs" />
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-4">
                      <label className="block text-[10px] text-slate-500 mb-0.5">Qty / Unit</label>
                      <input type="number" min="1" value={it.qty} onChange={(e) => updateItem(it.id, { qty: Math.max(1, Number(e.target.value) || 1) })} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                    </div>
                    <div className="col-span-8">
                      <label className="block text-[10px] text-slate-500 mb-0.5">Harga Satuan (Rp)</label>
                      <input type="number" min="0" step="1000" value={it.unitPrice} onChange={(e) => updateItem(it.id, { unitPrice: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Potongan / Diskon (Rp)</label>
                <input type="number" min="0" step="1000" value={discount} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Catatan Kaki Dokumen</label>
                <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
            <button type="button" disabled={saving || !clientName.trim()} onClick={handleSaveInvoice} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 text-xs shadow-sm transition-colors">
              <Save className="h-3.5 w-3.5" /> {saving ? "Menyimpan..." : "Terbitkan & Simpan Invoice"}
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-950 hover:bg-indigo-600 text-white font-bold py-2.5 px-4 text-xs transition-colors">
              <Printer className="h-3.5 w-3.5" /> Cetak PDF
            </button>
          </div>
        </div>

        <div className="xl:col-span-7 bg-slate-100/80 border border-slate-200/80 rounded-2xl p-4 sm:p-6">
          <InvoiceA4Sheet
            invoiceNumber={savedNumber || "INV/ZC/2026/DRAFT"}
            status={status}
            clientName={clientName}
            clientEmail={clientEmail}
            clientAddress={clientAddress}
            issueDate={issueDate}
            dueDate={dueDate}
            items={items}
            discount={discount}
            notes={notes}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 print:hidden">
        <h4 className="font-display font-extrabold text-sm text-slate-950 flex items-center gap-2">
          <FileText className="h-4 w-4 text-indigo-600" /> Riwayat Invoice Tersimpan ({history.length})
        </h4>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada invoice tersimpan. Gunakan editor di atas untuk menerbitkan invoice pertama.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-mono-code text-[10px] uppercase text-slate-500">
                  <th className="py-2 pr-3">No. Invoice</th>
                  <th className="py-2 pr-3">Klien / Instansi</th>
                  <th className="py-2 pr-3">Skema</th>
                  <th className="py-2 pr-3 text-right">Nominal</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-mono-code font-bold text-indigo-700">{inv.invoice_number}</td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">{inv.org}</td>
                    <td className="py-2.5 pr-3 font-mono-code text-slate-600">{inv.transaction_type}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-code font-bold">{fmtRp(inv.total_amount)}</td>
                    <td className="py-2.5 text-right">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold ${inv.status === "PAID" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        <CheckCircle2 className="h-3 w-3" /> {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export const InvoiceBuilderTab = InvoicePrintView;
