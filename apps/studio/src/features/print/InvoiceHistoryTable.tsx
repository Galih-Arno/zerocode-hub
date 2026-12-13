import { FileText, CheckCircle2 } from "lucide-react";

export interface SavedInvoice {
  id: string;
  invoice_number: string;
  org: string;
  transaction_type: string;
  total_amount: number;
  status: string;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function InvoiceHistoryTable({ history }: { history: SavedInvoice[] }) {
  return (
    <div className="zc-neu-card zc-neu-stagger rounded-3xl p-5 space-y-3 print:hidden">
      <h4 className="font-display font-extrabold text-sm text-slate-900 flex items-center gap-2">
        <FileText className="h-4 w-4 text-indigo-600" /> Riwayat Invoice Tersimpan ({history.length})
      </h4>
      {history.length === 0 ? (
        <p className="text-xs text-slate-600">Belum ada invoice tersimpan. Gunakan editor di atas untuk menerbitkan invoice pertama.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300/60 font-mono-code text-[10px] uppercase text-slate-600">
                <th className="py-2 pr-3">No. Invoice</th>
                <th className="py-2 pr-3">Klien / Instansi</th>
                <th className="py-2 pr-3">Skema</th>
                <th className="py-2 pr-3 text-right">Nominal</th>
                <th className="py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50">
              {history.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/40 transition-colors">
                  <td className="py-2.5 pr-3 font-mono-code font-bold text-indigo-700">{inv.invoice_number}</td>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900">{inv.org}</td>
                  <td className="py-2.5 pr-3 font-mono-code text-slate-600">{inv.transaction_type}</td>
                  <td className="py-2.5 pr-3 text-right font-mono-code font-bold">{fmtRp(inv.total_amount)}</td>
                  <td className="py-2.5 text-right">
                    <span className={`zc-neu-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold ${inv.status === "PAID" ? "text-emerald-700" : "text-amber-700"}`}>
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
  );
}
