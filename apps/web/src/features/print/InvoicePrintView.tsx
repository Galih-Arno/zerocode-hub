import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Printer, Save, Building2, FileText, CheckCircle2, CreditCard } from "lucide-react";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

interface SavedInvoice {
  id: string;
  invoice_number: string;
  client_name: string;
  client_email: string;
  product_name: string;
  amount_idr: number;
  status: string;
  created_at?: string;
}

interface OrgOption {
  id: string;
  name: string;
  pic_email?: string;
  city?: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

import type { InvoiceDraftContext } from "../studio/types";
export type { InvoiceDraftContext };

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

  const [clientName, setClientName] = useState("SMK PGRI PASIR SAKTI");
  const [clientEmail, setClientEmail] = useState("admin@smkpgripasirsakti.sch.id");
  const [clientAddress, setClientAddress] = useState("Lampung Timur, Lampung");
  const [issueDate, setIssueDate] = useState(todayIso);
  const [dueDate, setDueDate] = useState(dueIso);
  const [status, setStatus] = useState<"UNPAID" | "PAID">("UNPAID");
  const [discount, setDiscount] = useState<number>(0);
  const [notes, setNotes] = useState(
    "Serial aktivasi resmi & akses portal pelanggan diterbitkan otomatis setelah pembayaran terverifikasi."
  );

  const [items, setItems] = useState<LineItem[]>([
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
    const ctx = draftContext as unknown as Record<string, unknown>;
    if (ctx.clientName) setClientName(String(ctx.clientName));
    if (ctx.clientEmail) setClientEmail(String(ctx.clientEmail));
    if (ctx.notes) setNotes(String(ctx.notes));
    if (ctx.productName || ctx.amountIdr) {
      setItems([
        {
          id: String(Date.now()),
          description: `Lisensi Resmi ${String(ctx.productName || defaultProduct)}`,
          qty: 1,
          unitPrice: Number(ctx.amountIdr) || 1750000,
        },
      ]);
    }
  }, [draftContext, defaultProduct]);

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

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSaveInvoice = async () => {
    if (!clientName.trim()) return;
    setSaving(true);
    try {
      const summaryProduct = items.map((i) => `${i.description} (${i.qty}x)`).join("; ");
      const res = await fetch("/api/v1/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          client_name: clientName.trim(),
          client_email: clientEmail.trim(),
          product_name: summaryProduct.slice(0, 180),
          amount_idr: grandTotal,
          status,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSavedNumber(json.data?.invoice_number || "INV/ZC/2026/TERBIT");
        loadData();
        if (onLicenseProvisioned) await onLicenseProvisioned();
      }
    } finally {
      setSaving(false);
    }
  };

  const formatDateId = (iso: string) => {
    if (!iso) return "-";
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  };

  return (
    <div className="space-y-6">
      {/* Split-View: Editor Terstruktur (Kiri) + Live Preview Dokumen A4 Korporat (Kanan) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* PANEL KIRI: FORM BUILDER INVOICE */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs print:hidden">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display font-extrabold text-base text-slate-950">Editor Invoice &amp; Penagihan</h3>
              <p className="text-xs text-slate-500">Lengkapi data klien dan rincian layanan untuk menerbitkan dokumen resmi.</p>
            </div>
          </div>

          {/* Ambil Cepat dari Direktori Klien */}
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

          {/* Data Penerima Tagihan */}
          <div className="space-y-3">
            <span className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              1. Identitas Penerima Tagihan (Bill To)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Instansi / Usaha *</label>
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email PIC *</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Alamat / Kota Klien</label>
              <input
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Tanggal & Status Pembayaran */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <span className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              2. Tanggal &amp; Status Dokumen
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tgl Terbit</label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Jatuh Tempo</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "UNPAID" | "PAID")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold"
                >
                  <option value="UNPAID">BELUM LUNAS</option>
                  <option value="PAID">LUNAS (PAID)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Rincian Item Layanan */}
          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                3. Rincian Item Layanan &amp; Lisensi
              </span>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1 text-[11px] font-bold"
              >
                <Plus className="h-3 w-3" /> Tambah Baris
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((it, idx) => (
                <div key={it.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[10px] font-bold text-slate-400">ITEM #{idx + 1}</span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(it.id)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    placeholder="Deskripsi layanan atau lisensi..."
                    value={it.description}
                    onChange={(e) => updateItem(it.id, { description: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-4">
                      <label className="block text-[10px] text-slate-500 mb-0.5">Qty / Unit</label>
                      <input
                        type="number"
                        min="1"
                        value={it.qty}
                        onChange={(e) => updateItem(it.id, { qty: Math.max(1, Number(e.target.value) || 1) })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="col-span-8">
                      <label className="block text-[10px] text-slate-500 mb-0.5">Harga Satuan (Rp)</label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={it.unitPrice}
                        onChange={(e) => updateItem(it.id, { unitPrice: Math.max(0, Number(e.target.value) || 0) })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Potongan / Diskon (Rp)</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Catatan Kaki Dokumen</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveInvoice}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 text-xs shadow-sm transition-colors"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? "Menyimpan..." : "Terbitkan & Simpan Invoice"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-950 hover:bg-indigo-600 text-white font-bold py-2.5 px-4 text-xs transition-colors"
            >
              <Printer className="h-3.5 w-3.5" /> Cetak PDF
            </button>
          </div>
        </div>

        {/* PANEL KANAN: PRATINJAU LEMBAR INVOICE KORPORAT A4 */}
        <div className="xl:col-span-7 bg-slate-100/80 border border-slate-200/80 rounded-2xl p-4 sm:p-6">
          <div
            id="invoice-a4-sheet"
            className="bg-white border border-slate-200 rounded-xl shadow-md p-7 sm:p-10 text-slate-900 space-y-7 max-w-[210mm] mx-auto"
          >
            {/* Kop Surat Resmi */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-slate-950 text-white font-mono-code font-bold text-xs flex items-center justify-center">
                    &gt;_
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-black tracking-tight text-slate-950 leading-none">
                      ZEROCODE<span className="text-indigo-600">.</span>
                    </h2>
                    <p className="font-mono-code text-[10px] uppercase tracking-widest text-slate-500 mt-0.5">
                      Software Development &amp; Commercial Licensing
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                  Ekosistem Perangkat Lunak Kasir POS &amp; Akademik Sekolah
                  <br />
                  Email: billing@zerocode.id • Web: zerocode.id
                </p>
              </div>

              <div className="sm:text-right space-y-1.5">
                <span
                  className={`inline-block rounded-full px-3 py-0.5 font-mono-code text-[10px] font-bold tracking-wider ${
                    status === "PAID"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {status === "PAID" ? "● LUNAS / PAID" : "● MENUNGGU PEMBAYARAN"}
                </span>
                <h1 className="font-display text-2xl font-black tracking-wider text-slate-950">INVOICE</h1>
                <p className="font-mono-code text-xs font-semibold text-slate-600">
                  No: {savedNumber || "INV/ZC/2026/DRAFT"}
                </p>
              </div>
            </div>

            {/* Blok Informasi Tagihan */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 text-xs">
              <div className="sm:col-span-7 space-y-1">
                <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  DITAGIHKAN KEPADA (BILL TO):
                </span>
                <p className="font-display font-extrabold text-sm text-slate-950">{clientName || "-"}</p>
                {clientAddress && <p className="text-slate-600">{clientAddress}</p>}
                {clientEmail && <p className="text-slate-500 font-mono-code text-[11px]">{clientEmail}</p>}
              </div>

              <div className="sm:col-span-5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal Terbit</span>
                  <span className="font-semibold text-slate-900">{formatDateId(issueDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Jatuh Tempo</span>
                  <span className="font-semibold text-slate-900">{formatDateId(dueDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mata Uang</span>
                  <span className="font-mono-code font-semibold text-slate-900">IDR (Rupiah)</span>
                </div>
              </div>
            </div>

            {/* Tabel Rincian Item Bersih (Tanpa Kotak Input) */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-white font-mono-code text-[10px] uppercase tracking-wider">
                    <th className="py-2.5 px-3 text-center rounded-tl-lg w-10">No</th>
                    <th className="py-2.5 px-3 text-left">Deskripsi Layanan &amp; Lisensi</th>
                    <th className="py-2.5 px-3 text-center w-14">Qty</th>
                    <th className="py-2.5 px-3 text-right w-32">Harga Satuan</th>
                    <th className="py-2.5 px-3 text-right rounded-tr-lg w-36">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 border-b border-slate-300">
                  {items.map((it, idx) => (
                    <tr key={it.id}>
                      <td className="py-3 px-3 text-center text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-3 font-medium text-slate-900">{it.description || "-"}</td>
                      <td className="py-3 px-3 text-center font-mono-code">{it.qty}</td>
                      <td className="py-3 px-3 text-right font-mono-code text-slate-600">{fmtRp(it.unitPrice)}</td>
                      <td className="py-3 px-3 text-right font-mono-code font-bold text-slate-950">
                        {fmtRp(it.qty * it.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Ringkasan Total & Instruksi Pembayaran */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start pt-1">
              <div className="sm:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-[11px] space-y-1.5">
                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-indigo-600" /> Instruksi Transfer Pembayaran Resmi:
                </p>
                <p className="text-slate-600">
                  Bank BCA: <span className="font-mono-code font-bold text-slate-900">8890-1122-3344</span> a.n. ZEROCODE Software Studio
                </p>
                <p className="text-slate-600">
                  Bank BRI: <span className="font-mono-code font-bold text-slate-900">0021-01-009988-50-1</span> a.n. ZEROCODE Software Studio
                </p>
                {notes && <p className="text-[10px] text-slate-500 pt-1.5 border-t border-slate-200/80">{notes}</p>}
              </div>

              <div className="sm:col-span-5 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono-code font-semibold">{fmtRp(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Diskon / Potongan</span>
                    <span className="font-mono-code font-semibold">- {fmtRp(discount)}</span>
                  </div>
                )}
                <div className="border-t-2 border-slate-900 pt-2 flex justify-between items-center">
                  <span className="font-display font-extrabold text-sm text-slate-950">TOTAL TAGIHAN</span>
                  <span className="font-display font-black text-lg text-indigo-700">{fmtRp(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Footer Pengesahan Dokumen */}
            <div className="pt-6 border-t border-slate-100 flex items-end justify-between text-[11px] text-slate-500">
              <div>
                <p>Dokumen ini diterbitkan secara elektronik oleh sistem penagihan resmi ZEROCODE.</p>
                <p className="font-mono-code text-[10px] text-slate-400 mt-0.5">
                  REF: {savedNumber || "DRAFT-PREVIEW"} • VALID WITHOUT WET SIGNATURE
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-700">Hormat Kami,</p>
                <p className="font-display font-extrabold text-slate-950 mt-6">ZEROCODE Billing &amp; Licensing</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Arsip Riwayat Invoice Tersimpan */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 print:hidden">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-extrabold text-sm text-slate-950 flex items-center gap-2">
            <FileText className="h-4 w-4 text-indigo-600" /> Riwayat Invoice Tersimpan ({history.length})
          </h4>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada invoice tersimpan. Gunakan editor di atas untuk menerbitkan invoice pertama.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-mono-code text-[10px] uppercase text-slate-500">
                  <th className="py-2 pr-3">No. Invoice</th>
                  <th className="py-2 pr-3">Klien / Instansi</th>
                  <th className="py-2 pr-3">Layanan</th>
                  <th className="py-2 pr-3 text-right">Nominal</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-mono-code font-bold text-indigo-700">{inv.invoice_number}</td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">
                      {inv.client_name}
                      <span className="block font-normal text-[11px] text-slate-400">{inv.client_email}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 max-w-xs truncate">{inv.product_name}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-code font-bold">{fmtRp(inv.amount_idr)}</td>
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
