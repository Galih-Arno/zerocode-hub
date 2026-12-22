import { STUDIO_BANK_ACCOUNTS } from "../../lib/paymentAccounts";
import { CreditCard } from "lucide-react";

export interface InvoiceLineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface InvoiceSheetProps {
  invoiceNumber: string;
  status: "UNPAID" | "PAID" | string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceLineItem[];
  discount?: number;
  notes?: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

const formatDateId = (iso: string) => {
  if (!iso) return "-";
  const clean = iso.slice(0, 10);
  const d = new Date(clean + "T00:00:00");
  return Number.isNaN(d.getTime())
    ? clean
    : d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
};

export function InvoiceA4Sheet({
  invoiceNumber,
  status,
  clientName,
  clientEmail,
  clientAddress,
  issueDate,
  dueDate,
  items,
  discount = 0,
  notes,
}: InvoiceSheetProps) {
  const subtotal = items.reduce((acc, it) => acc + Math.max(0, it.qty) * Math.max(0, it.unitPrice), 0);
  const grandTotal = Math.max(0, subtotal - Math.max(0, discount));

  return (
    <div
      id="invoice-a4-sheet"
      className="bg-white border border-slate-200 rounded-xl shadow-md p-7 sm:p-10 text-slate-900 space-y-7 max-w-[210mm] mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-slate-950 text-white font-mono-code font-bold text-xs flex items-center justify-center">
              ;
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
          <p className="font-mono-code text-xs font-semibold text-slate-600">No: {invoiceNumber}</p>
        </div>
      </div>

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

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start pt-1">
        <div className="sm:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-[11px] space-y-1.5">
          <p className="font-bold text-slate-900 flex items-center gap-1.5">
            <CreditCard className="h-3.5 w-3.5 text-indigo-600" /> Instruksi Transfer Pembayaran Resmi:
          </p>
          <p className="text-slate-600">
            {STUDIO_BANK_ACCOUNTS.BCA.label}: <span className="font-mono-code font-bold text-slate-900">{STUDIO_BANK_ACCOUNTS.BCA.number}</span> a.n. {STUDIO_BANK_ACCOUNTS.BCA.holder}
          </p>
          <p className="text-slate-600">
            {STUDIO_BANK_ACCOUNTS.BRI.label}: <span className="font-mono-code font-bold text-slate-900">{STUDIO_BANK_ACCOUNTS.BRI.number}</span> a.n. {STUDIO_BANK_ACCOUNTS.BRI.holder}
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

      <div className="pt-6 border-t border-slate-100 flex items-end justify-between text-[11px] text-slate-500">
        <div>
          <p>Dokumen ini diterbitkan secara elektronik oleh sistem penagihan resmi ZEROCODE.</p>
          <p className="font-mono-code text-[10px] text-slate-400 mt-0.5">
            REF: {invoiceNumber} • VALID WITHOUT WET SIGNATURE
          </p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-slate-700">Hormat Kami,</p>
          <p className="font-display font-extrabold text-slate-950 mt-6">ZEROCODE Billing &amp; Licensing</p>
        </div>
      </div>
    </div>
  );
}
