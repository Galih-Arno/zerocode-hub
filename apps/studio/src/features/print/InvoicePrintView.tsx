import { notifyError } from "../../lib/notify";
import { readApiError } from "../../lib/api";
import { useEffect, useMemo, useState } from "react";
import { InvoiceA4Sheet, type InvoiceLineItem } from "./InvoiceA4Sheet";
import { InvoiceEditorForm, type OrgOption } from "./InvoiceEditorForm";
import { InvoiceHistoryTable, type SavedInvoice } from "./InvoiceHistoryTable";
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
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [issueDate, setIssueDate] = useState(todayIso);
  const [dueDate, setDueDate] = useState(dueIso);
  const [status, setStatus] = useState<"UNPAID" | "PAID">("UNPAID");
  const [discount, setDiscount] = useState<number>(0);
  const [notes, setNotes] = useState(
    "Serial aktivasi resmi & akses portal pelanggan diterbitkan otomatis setelah pembayaran terverifikasi."
  );
  const [items, setItems] = useState<InvoiceLineItem[]>([
    { id: "1", description: `Lisensi Resmi ${defaultProduct} — Paket Tahunan + Dukungan SLA`, qty: 1, unitPrice: 1750000 },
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
      setItems([{ id: String(Date.now()), description: `Lisensi Resmi ${draftContext.productName}`, qty: 1, unitPrice: 1750000 }]);
    }
  }, [draftContext]);

  const loadData = () => {
    fetch("/api/v1/invoices", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((j) => { if (j.success && Array.isArray(j.data)) setHistory(j.data); }).catch((err) => console.warn("[InvoicePrintView] fetch fallback:", err));
    fetch("/api/v1/organizations", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((j) => { if (j.success && Array.isArray(j.data)) setOrgs(j.data); }).catch((err) => console.warn("[InvoicePrintView] fetch fallback:", err));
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

  const subtotal = useMemo(() => items.reduce((acc, it) => acc + Math.max(0, it.qty) * Math.max(0, it.unitPrice), 0), [items]);
  const grandTotal = Math.max(0, subtotal - Math.max(0, discount));

  const addItem = () => setItems((prev) => [...prev, { id: String(Date.now()), description: "Layanan Setup, Migrasi Data & Pelatihan Admin", qty: 1, unitPrice: 500000 }]);
  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const removeItem = (id: string) => { if (items.length > 1) setItems((prev) => prev.filter((it) => it.id !== id)); };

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
        notifyError(await readApiError(res, "Gagal menerbitkan invoice"));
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
        <InvoiceEditorForm
          orgs={orgs} selectedOrgId={selectedOrgId} onSelectOrg={handleSelectOrg}
          clientName={clientName} onClientNameChange={setClientName}
          clientEmail={clientEmail} onClientEmailChange={setClientEmail}
          clientAddress={clientAddress} onClientAddressChange={setClientAddress}
          issueDate={issueDate} onIssueDateChange={setIssueDate}
          dueDate={dueDate} onDueDateChange={setDueDate}
          status={status} onStatusChange={setStatus}
          items={items} onAddItem={addItem} onUpdateItem={updateItem} onRemoveItem={removeItem}
          discount={discount} onDiscountChange={setDiscount}
          notes={notes} onNotesChange={setNotes}
          saving={saving} onSave={handleSaveInvoice}
        />
        <div className="xl:col-span-7 bg-slate-100/80 border border-slate-200/80 rounded-2xl p-4 sm:p-6">
          <InvoiceA4Sheet
            invoiceNumber={savedNumber || "INV/ZC/2026/DRAFT"} status={status}
            clientName={clientName} clientEmail={clientEmail} clientAddress={clientAddress}
            issueDate={issueDate} dueDate={dueDate} items={items} discount={discount} notes={notes}
          />
        </div>
      </div>
      <InvoiceHistoryTable history={history} />
    </div>
  );
}

export const InvoiceBuilderTab = InvoicePrintView;
