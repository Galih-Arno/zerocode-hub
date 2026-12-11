import { useEffect, useState } from "react";
import { Printer, Save, CheckCircle2, FileText, KeyRound } from "lucide-react";
import type { InvoiceDraftContext } from "../studio/types";

interface InvoiceItem {
  id: string;
  invoice_number: string;
  org: string;
  items: Array<{ description: string; amount: number; product_slug?: string }>;
  total_amount: number;
  status: string;
  due_date: string;
}

export function InvoicePrintView({
  defaultProduct,
  draftContext,
  onLicenseProvisioned,
}: {
  defaultProduct: string;
  draftContext?: InvoiceDraftContext | null;
  onLicenseProvisioned?: () => void;
}) {
  const token = localStorage.getItem("zc_admin_token") || "";
  const [clientName, setClientName] = useState(draftContext?.orgName || "SMK PGRI Pasir Sakti");
  const [clientEmail, setClientEmail] = useState(draftContext?.picEmail || "admin@smkpgripasirsakti.sch.id");
  const [productSlug, setProductSlug] = useState(draftContext?.productSlug || "raporin");
  const [productName, setProductName] = useState(draftContext?.productName || defaultProduct || "Raporin");
  const [amount, setAmount] = useState(2500000);
  const [activeInvNo, setActiveInvNo] = useState("INV/ZC/2026/DRAFT");
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [provisionedNotice, setProvisionedNotice] = useState("");

  useEffect(() => {
    if (draftContext) {
      setClientName(draftContext.orgName);
      setClientEmail(draftContext.picEmail);
      setProductSlug(draftContext.productSlug);
      setProductName(draftContext.productName);
    }
  }, [draftContext]);

  const loadInvoices = async () => {
    if (!token) return;
    const res = await fetch("/api/v1/invoices", { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) {
      const j = await res.json();
      if (j.success) setInvoices(j.data);
    }
  };

  useEffect(() => { loadInvoices(); }, [token]);

  const handleSave = async () => {
    if (!token) return alert("Silakan masuk ke Studio Admin terlebih dahulu untuk menyimpan invoice.");
    setSaving(true);
    try {
      const res = await fetch("/api/v1/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          org_name: clientName,
          pic_email: clientEmail,
          product_slug: productSlug,
          transaction_type: "LICENSE_PURCHASE",
          description: `Lisensi & Dukungan Teknis — ${productName}`,
          total_amount: amount,
          due_days: 14,
        }),
      });
      const j = await res.json();
      if (j.success) {
        setActiveInvNo(j.data.invoice_number);
        await loadInvoices();
      }
    } finally { setSaving(false); }
  };

  const handleMarkPaid = async (id: string) => {
    await fetch(`/api/v1/invoices/${id}/pay`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ payment_method: "TRANSFER_BANK" }),
    });
    await loadInvoices();
  };

  const handleProvisionLicense = async (inv: InvoiceItem) => {
    const res = await fetch(`/api/v1/invoices/${inv.id}/provision-license`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.success) {
      setProvisionedNotice(`Lisensi aktif untuk ${inv.org}: ${j.data.license_key}`);
      onLicenseProvisioned?.();
    }
  };

  return (
    <section className="space-y-6">
      {provisionedNotice && (
        <div className="no-print mx-auto max-w-3xl rounded-xl border-2 border-emerald-600 bg-emerald-50 px-4 py-3 text-xs font-mono-code font-bold text-emerald-900">
          ✓ {provisionedNotice}
        </div>
      )}

      <div className="no-print grid gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 bg-white p-4">
        <input value={clientName} onChange={(e) => setClientName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Nama Klien / Sekolah" />
        <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Email PIC Klien" />
        <input value={productName} onChange={(e) => setProductName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Nama Produk" />
        <div className="flex gap-2">
          <button disabled={saving} onClick={handleSave} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
            <Save className="h-4 w-4" /> {saving ? "..." : "Simpan"}
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800">
            <Printer className="h-4 w-4" /> Cetak
          </button>
        </div>
      </div>

      <div className="print-sheet mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">ZEROCODE</h2>
            <p className="text-xs text-slate-500">Software Development &amp; Digital Solutions</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900">INVOICE RESMI</p>
            <p className="text-xs font-mono text-slate-600">No: {activeInvNo}</p>
          </div>
        </div>
        <div className="mt-6 text-sm">
          <p className="text-slate-500">Ditagihkan Kepada:</p>
          <p className="font-bold text-slate-900">{clientName}</p>
          <p className="text-xs text-slate-500">{clientEmail}</p>
        </div>
        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-left">
              <th className="py-2 px-3">Deskripsi Layanan / Lisensi</th>
              <th className="py-2 px-3 text-right">Nominal (IDR)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-3 px-3">Lisensi &amp; Dukungan Teknis — <strong>{productName}</strong></td>
              <td className="py-3 px-3 text-right">Rp {amount.toLocaleString("id-ID")}</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-6 flex justify-between items-center text-sm">
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="no-print w-40 rounded border border-slate-300 px-2 py-1 text-xs" />
          <p className="font-bold text-base text-slate-900">Total: Rp {amount.toLocaleString("id-ID")}</p>
        </div>
      </div>

      {token && (
        <div className="no-print mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <FileText className="h-4 w-4 text-slate-700" /> Riwayat Invoice Tersimpan ({invoices.length})
          </h3>
          <div className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex flex-wrap items-center justify-between py-2.5 gap-2 text-xs">
                <div>
                  <span className="font-mono font-bold text-slate-800">{inv.invoice_number}</span> — <strong>{inv.org}</strong>
                  <p className="text-slate-500">Rp {inv.total_amount.toLocaleString("id-ID")} • Jatuh tempo: {inv.due_date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActiveInvNo(inv.invoice_number);
                      setClientName(inv.org);
                      setAmount(inv.total_amount);
                      if (inv.items?.[0]?.description) setProductName(inv.items[0].description.replace("Lisensi & Dukungan Teknis — ", ""));
                    }}
                    className="rounded border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50"
                  >
                    Muat ke Kertas
                  </button>
                  {inv.status === "PAID" ? (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> LUNAS
                      </span>
                      <button
                        onClick={() => handleProvisionLicense(inv)}
                        className="inline-flex items-center gap-1 rounded bg-[#0f1412] px-2.5 py-1 font-bold text-amber-300 hover:bg-emerald-700 hover:text-white"
                      >
                        <KeyRound className="h-3 w-3" /> Terbitkan Lisensi
                      </button>
                    </>
                  ) : (
                    <button onClick={() => handleMarkPaid(inv.id)} className="rounded bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-700">
                      Tandai Lunas
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
