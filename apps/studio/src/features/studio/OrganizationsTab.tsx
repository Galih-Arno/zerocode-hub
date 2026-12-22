import { notifyError } from "../../lib/notify";
import { useState } from "react";
import { Building2, Mail, MessageCircle, ShieldCheck, Trash2 } from "lucide-react";
import { readApiError } from "../../lib/api";
import type { OrganizationRow } from "./types";

export function OrganizationsTab({
  token,
  organizations,
  onReload,
}: {
  token: string;
  organizations: OrganizationRow[];
  onReload: () => void;
}) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const formatWa = (phone: string, orgName: string) => {
    const digits = phone.replace(/\D/g, "");
    if (!digits) return null;
    const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    const text = encodeURIComponent(`Halo ${orgName}, kami dari tim ZEROCODE Software Studio ingin mengonfirmasi status layanan perangkat lunak Anda.`);
    return `https://wa.me/${intl}?text=${text}`;
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/organizations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        notifyError(await readApiError(res, "Gagal menghapus institusi klien"));
        return;
      }
      setConfirmId(null);
      onReload();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="zc-neu-card zc-neu-stagger rounded-3xl overflow-hidden">
      <div className="p-5 border-b border-slate-300/60 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-extrabold text-slate-900">Direktori Institusi &amp; Mitra Klien</h3>
          <p className="text-xs text-slate-600">Rekap total belanja lunas dan lisensi aktif per organisasi klien.</p>
        </div>
        <span className="zc-neu-pill rounded-full px-3 py-1 font-mono-code text-xs font-bold text-slate-900">{organizations.length} KLIEN TERDAFTAR</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-200/50 text-xs font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-5 py-3.5">Kode &amp; Nama Institusi</th>
              <th className="px-5 py-3.5">PIC &amp; Kontak</th>
              <th className="px-5 py-3.5">Lisensi Aktif</th>
              <th className="px-5 py-3.5">Total Belanja Lunas</th>
              <th className="px-5 py-3.5 text-right">Aksi Cepat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300/50">
            {organizations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                  Belum ada data institusi klien. Terbitkan lisensi atau invoice pertama Anda untuk mencatat klien.
                </td>
              </tr>
            ) : (
              organizations.map((org) => {
                const waLink = formatWa(org.pic_phone, org.name);
                const isEmpty = Number(org.active_licenses || 0) === 0 && Number(org.paid_revenue || 0) === 0;
                return (
                  <tr key={org.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="zc-neu-inset h-9 w-9 rounded-xl text-indigo-600 flex items-center justify-center shrink-0">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{org.name}</p>
                          <p className="font-mono-code text-[11px] text-slate-500">{org.code} // {org.org_type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-slate-800">{org.pic_name}</p>
                      <p className="text-slate-600 inline-flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3" /> {org.pic_email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="zc-neu-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-code text-xs font-bold text-slate-900">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> {org.active_licenses} Aktif
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono-code text-xs font-bold text-slate-900">
                      Rp {Number(org.paid_revenue || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {waLink ? (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3.5 py-1 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </a>
                        ) : (
                          <a
                            href={`mailto:${org.pic_email}`}
                            className="zc-neu-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold text-slate-700 hover:text-indigo-600"
                          >
                            <Mail className="h-3.5 w-3.5" /> Email PIC
                          </a>
                        )}

                        {isEmpty && (
                          confirmId === org.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={busyId === org.id}
                                onClick={() => handleDelete(org.id)}
                                className="rounded-full bg-rose-600 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3 py-1 text-xs font-bold text-white cursor-pointer"
                              >
                                {busyId === org.id ? "..." : "Ya, Hapus"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmId(null)}
                                className="zc-neu-btn rounded-full px-2.5 py-1 text-xs font-bold text-slate-700 cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmId(org.id)}
                              title="Hapus akun klien uji/kosong"
                              className="bg-rose-100 hover:bg-rose-200 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-rose-900 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Hapus
                            </button>
                          )
                        )}
                      </div>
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
