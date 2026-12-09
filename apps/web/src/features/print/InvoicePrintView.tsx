import { useState } from "react";
import { Printer } from "lucide-react";

export function InvoicePrintView({ defaultProduct }: { defaultProduct: string }) {
  const [clientName, setClientName] = useState("SMK PGRI Pasir Sakti");
  const [productName, setProductName] = useState(defaultProduct || "Raporin");
  const [amount, setAmount] = useState(2500000);

  return (
    <section className="space-y-4">
      <div className="no-print grid gap-3 sm:grid-cols-3 rounded-xl border border-slate-200 bg-white p-4">
        <input value={clientName} onChange={(e) => setClientName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Nama Klien / Sekolah" />
        <input value={productName} onChange={(e) => setProductName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Nama Produk" />
        <button onClick={() => window.print()} className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
          <Printer className="h-4 w-4" /> Cetak / Simpan PDF A4
        </button>
      </div>

      <div className="print-sheet mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">ZEROCODE</h2>
            <p className="text-xs text-slate-500">Software Development & Digital Solutions</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900">INVOICE RESMI</p>
            <p className="text-xs text-slate-500">No: INV/ZC/2026/0001</p>
          </div>
        </div>
        <div className="mt-6 text-sm">
          <p className="text-slate-500">Ditagihkan Kepada:</p>
          <p className="font-bold text-slate-900">{clientName}</p>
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
              <td className="py-3 px-3">Lisensi & Dukungan Teknis — <strong>{productName}</strong></td>
              <td className="py-3 px-3 text-right">Rp {amount.toLocaleString("id-ID")}</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-6 flex justify-between items-center text-sm">
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="no-print w-40 rounded border border-slate-300 px-2 py-1 text-xs" />
          <p className="font-bold text-base text-slate-900">Total: Rp {amount.toLocaleString("id-ID")}</p>
        </div>
      </div>
    </section>
  );
}
