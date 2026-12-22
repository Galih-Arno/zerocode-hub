import { useState } from "react";
import { readApiError } from "../../lib/api";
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
  const [actionError, setActionError] = useState("");

  const updateStatus = async (id: string, status: string): Promise<boolean> => {
    setActionError("");
    const res = await fetch(`/api/v1/quotations/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setActionError(await readApiError(res, "Gagal memperbarui status penawaran"));
      return false;
    }
    onReload();
    return true;
  };

  return (
    <div className="zc-neu-card zc-neu-stagger rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-3">
        <div>
          <span className="font-mono-code text-xs font-bold uppercase text-indigo-600">// LEAD_PIPELINE</span>
          <h2 className="font-display text-xl font-extrabold text-slate-900">Permintaan Penawaran dari Etalase Publik</h2>
        </div>
        <span className="zc-neu-pill rounded-full px-3 py-1 font-mono-code text-xs font-bold text-slate-600">Total: {quotations.length} tiket</span>
      </div>

      {actionError && (
        <div className="rounded-2xl border-2 border-rose-600 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">{actionError}</div>
      )}

      {quotations.length === 0 ? (
        <p className="zc-neu-inset text-sm text-slate-600 py-8 text-center rounded-2xl">
          Belum ada permintaan penawaran masuk. Calon klien dapat mengirimkannya melalui tombol "Ajukan Penawaran" di halaman depan.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300/60 font-mono-code text-[11px] uppercase text-slate-600">
                <th className="py-2.5 pr-3">Tiket</th>
                <th className="py-2.5 pr-3">Instansi / Usaha</th>
                <th className="py-2.5 pr-3">PIC &amp; Kontak</th>
                <th className="py-2.5 pr-3">Produk &amp; Skema</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50">
              {quotations.map((q) => (
                <tr key={q.id} className="hover:bg-white/40 transition-colors">
                  <td className="py-3 pr-3 font-mono-code text-xs font-bold text-indigo-600">{q.quote_number}</td>
                  <td className="py-3 pr-3">
                    <p className="font-bold text-slate-900">{q.org_name}</p>
                    {q.notes && <p className="text-xs text-slate-600">{q.notes}</p>}
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-semibold text-slate-900">{q.pic_name}</p>
                    <p className="font-mono-code text-slate-600">{q.pic_contact}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p className="font-bold text-slate-900">{q.product_name}</p>
                    <p className="text-slate-600">{q.plan_type}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      value={q.status}
                      onChange={async (e) => {
                        await updateStatus(q.id, e.target.value);
                      }}
                      className="zc-neu-inset rounded-xl text-slate-900 px-2.5 py-1.5 font-mono-code text-xs font-bold"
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
                        const ok = await updateStatus(q.id, "INVOICED");
                        if (!ok) return;
                        onCreateInvoiceFromQuote({
                          orgName: q.org_name,
                          picEmail: q.pic_contact.includes("@") ? q.pic_contact : `admin@${q.org_name.toLowerCase().replace(/[^a-z0-9]/g, "")}.id`,
                          productSlug: q.product_slug || "skola",
                          productName: q.product_name,
                        });
                      }}
                      className="zc-neu-btn-primary rounded-xl px-3.5 py-1.5 font-mono-code text-xs font-bold cursor-pointer"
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
