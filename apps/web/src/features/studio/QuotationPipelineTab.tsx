import type { InvoiceDraftContext, QuotationRow } from "./types";

export function QuotationPipelineTab({
  token,
  quotations,
  onReload,
  onCreateInvoiceFromQuote,
}: {
  token: string;
  quotations: QuotationRow[];
  onReload: () => void;
  onCreateInvoiceFromQuote: (ctx: InvoiceDraftContext) => void;
}) {
  return (
    <div className="ag-card rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200/15 pb-3">
        <div>
          <span className="font-mono-code text-xs font-bold uppercase text-indigo-600">// LEAD_PIPELINE</span>
          <h2 className="font-display text-xl font-bold text-slate-950">Permintaan Penawaran dari Etalase Publik</h2>
        </div>
        <span className="font-mono-code text-xs font-bold text-slate-500">Total: {quotations.length} tiket</span>
      </div>

      {quotations.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
          Belum ada permintaan penawaran masuk. Calon klien dapat mengirimkannya melalui tombol "Ajukan Penawaran" di halaman depan.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 font-mono-code text-[11px] uppercase text-slate-500">
                <th className="py-2.5 pr-3">Tiket</th>
                <th className="py-2.5 pr-3">Instansi / Usaha</th>
                <th className="py-2.5 pr-3">PIC &amp; Kontak</th>
                <th className="py-2.5 pr-3">Produk &amp; Skema</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {quotations.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3 font-mono-code text-xs font-bold text-indigo-600">{q.quote_number}</td>
                  <td className="py-3 pr-3">
                    <p className="font-bold text-slate-950">{q.org_name}</p>
                    {q.notes && <p className="text-xs text-slate-500">{q.notes}</p>}
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-semibold text-slate-950">{q.pic_name}</p>
                    <p className="font-mono-code text-slate-500">{q.pic_contact}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-bold text-slate-950">{q.product_name}</p>
                    <p className="text-slate-500">{q.plan_type}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      value={q.status}
                      onChange={async (e) => {
                        await fetch(`/api/v1/quotations/${q.id}/status`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                          body: JSON.stringify({ status: e.target.value }),
                        });
                        onReload();
                      }}
                      className="rounded border border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-2 py-1 font-mono-code text-xs font-bold"
                    >
                      <option value="NEW">NEW</option>
                      <option value="QUOTED">QUOTED</option>
                      <option value="INVOICED">INVOICED</option>
                      <option value="WON">WON</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={async () => {
                        await fetch(`/api/v1/quotations/${q.id}/status`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                          body: JSON.stringify({ status: "INVOICED" }),
                        });
                        onReload();
                        onCreateInvoiceFromQuote({
                          orgName: q.org_name,
                          picEmail: q.pic_contact.includes("@") ? q.pic_contact : `admin@${q.org_name.toLowerCase().replace(/[^a-z0-9]/g, "")}.id`,
                          productSlug: q.product_slug || "raporin",
                          productName: q.product_name,
                        });
                      }}
                      className="ag-btn rounded-lg bg-slate-950 px-3 py-1.5 font-mono-code text-xs font-bold text-amber-300 hover:bg-indigo-600 hover:text-white"
                    >
                      Buat Invoice A4 →
                    </button>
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
