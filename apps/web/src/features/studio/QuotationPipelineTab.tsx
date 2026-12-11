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
    <div className="obsidian-card rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-800/15 pb-3">
        <div>
          <span className="font-mono-code text-xs font-bold uppercase text-emerald-700">// LEAD_PIPELINE</span>
          <h2 className="font-display text-xl font-bold text-white">Permintaan Penawaran dari Etalase Publik</h2>
        </div>
        <span className="font-mono-code text-xs font-bold text-slate-400">Total: {quotations.length} tiket</span>
      </div>

      {quotations.length === 0 ? (
        <p className="text-sm text-slate-400 py-8 text-center bg-[#090d16] rounded-lg border border-dashed border-slate-800">
          Belum ada permintaan penawaran masuk. Calon klien dapat mengirimkannya melalui tombol "Ajukan Penawaran" di halaman depan.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-slate-800 font-mono-code text-[11px] uppercase text-slate-400">
                <th className="py-2.5 pr-3">Tiket</th>
                <th className="py-2.5 pr-3">Instansi / Usaha</th>
                <th className="py-2.5 pr-3">PIC &amp; Kontak</th>
                <th className="py-2.5 pr-3">Produk &amp; Skema</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {quotations.map((q) => (
                <tr key={q.id} className="hover:bg-[#090d16]/70">
                  <td className="py-3 pr-3 font-mono-code text-xs font-bold text-emerald-700">{q.quote_number}</td>
                  <td className="py-3 pr-3">
                    <p className="font-bold text-white">{q.org_name}</p>
                    {q.notes && <p className="text-xs text-slate-500">{q.notes}</p>}
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-semibold text-white">{q.pic_name}</p>
                    <p className="font-mono-code text-slate-400">{q.pic_contact}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-bold text-white">{q.product_name}</p>
                    <p className="text-slate-400">{q.plan_type}</p>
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
                      className="rounded border border-slate-700 bg-[#07090e] text-white focus:border-violet-400 focus:outline-none px-2 py-1 font-mono-code text-xs font-bold"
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
                      className="cyber-btn rounded-lg bg-[#0f1412] px-3 py-1.5 font-mono-code text-xs font-bold text-amber-300 hover:bg-emerald-600 hover:text-white"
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
