import { Building2, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import type { OrganizationRow } from "./types";

export function OrganizationsTab({ organizations }: { organizations: OrganizationRow[] }) {
  const formatWa = (phone: string, orgName: string) => {
    const digits = phone.replace(/\D/g, "");
    if (!digits) return null;
    const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    const text = encodeURIComponent(`Halo ${orgName}, kami dari tim ZEROCODE Software Studio ingin mengonfirmasi status layanan perangkat lunak Anda.`);
    return `https://wa.me/${intl}?text=${text}`;
  };

  return (
    <div className="ag-card rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-extrabold text-slate-950">Direktori Institusi &amp; Mitra Klien</h3>
          <p className="text-xs text-slate-500">Rekap total belanja lunas dan lisensi aktif per organisasi klien.</p>
        </div>
        <span className="font-mono-code text-xs font-bold text-indigo-600">{organizations.length} KLIEN TERDAFTAR</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Kode &amp; Nama Institusi</th>
              <th className="px-5 py-3.5">PIC &amp; Kontak</th>
              <th className="px-5 py-3.5">Lisensi Aktif</th>
              <th className="px-5 py-3.5">Total Belanja Lunas</th>
              <th className="px-5 py-3.5 text-right">Aksi Cepat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {organizations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                  Belum ada data institusi klien. Terbitkan lisensi atau invoice pertama Anda untuk mencatat klien.
                </td>
              </tr>
            ) : (
              organizations.map((org) => {
                const waLink = formatWa(org.pic_phone, org.name);
                return (
                  <tr key={org.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-950">{org.name}</p>
                          <p className="font-mono-code text-[11px] text-slate-400">{org.code} // {org.org_type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-slate-800">{org.pic_name}</p>
                      <p className="text-slate-500 inline-flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3" /> {org.pic_email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono-code text-xs font-bold text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" /> {org.active_licenses} Aktif
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono-code text-xs font-bold text-slate-900">
                      Rp {Number(org.paid_revenue || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {waLink ? (
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      ) : (
                        <a
                          href={`mailto:${org.pic_email}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300"
                        >
                          <Mail className="h-3.5 w-3.5" /> Email PIC
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
