import { useState } from "react";
import { Building2, CheckCircle2, Mail, MapPin, Phone, Save, User } from "lucide-react";
import { readApiError } from "../../lib/api";
import { saveCustomerSession, type CustomerSession, type CustomerUser } from "../../lib/customerSession";

interface Props {
  session: CustomerSession;
  onSessionUpdated: (next: CustomerSession) => void;
}

export function PortalProfileTab({ session, onSessionUpdated }: Props) {
  const [orgName, setOrgName] = useState(session.user.org_name || "");
  const [orgType, setOrgType] = useState(session.user.org_type || "COMMERCIAL");
  const [fullName, setFullName] = useState(session.user.full_name || "");
  const [phone, setPhone] = useState(session.user.phone === "-" ? "" : session.user.phone || "");
  const [city, setCity] = useState(session.user.city || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setSaved(false);
    try {
      const res = await fetch("/api/v1/customer/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          org_name: orgName.trim(),
          org_type: orgType,
          full_name: fullName.trim(),
          phone: phone.trim(),
          city: city.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(await readApiError(res, "Gagal memperbarui profil instansi"));
      }
      const nextUser: CustomerUser = { ...session.user, ...json.data };
      const nextSession: CustomerSession = { token: session.token, user: nextUser };
      saveCustomerSession(nextSession);
      onSessionUpdated(nextSession);
      setSaved(true);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan saat menyimpan profil");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5">
      <div>
        <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">DATA ADMINISTRASI KLIEN</span>
        <h2 className="font-display text-xl font-extrabold text-slate-950 mt-0.5">Profil Instansi &amp; Penanggung Jawab (PIC)</h2>
        <p className="text-xs text-slate-600 mt-1">
          Data ini tercantum pada sertifikat lisensi digital, dokumen invoice resmi, dan koordinasi dukungan teknis.
        </p>
      </div>

      {err && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">{err}</div>}
      {saved && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> Profil instansi dan penanggung jawab berhasil diperbarui.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Instansi / Sekolah / Usaha *</label>
            <div className="relative">
              <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Masukkan nama instansi atau badan usaha" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori Institusi *</label>
            <select value={orgType} onChange={(e) => setOrgType(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none">
              <option value="COMMERCIAL">Usaha / Ritel / F&amp;B</option>
              <option value="CORPORATE">Perusahaan / Kantor</option>
              <option value="SCHOOL">Sekolah / Lembaga Pendidikan</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Penanggung Jawab (PIC) *</label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Masukkan nama lengkap PIC" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp Aktif *</label>
            <div className="relative">
              <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Masukkan nomor WhatsApp" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Kota / Kabupaten</label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Masukkan kota atau kabupaten" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Terdaftar (Identitas Login)</label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input disabled value={session.user.email} className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-500" />
          </div>
        </div>

        <div className="pt-2">
          <button disabled={busy} type="submit" className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-2.5 text-xs font-bold cursor-pointer">
            <Save className="h-4 w-4" />
            {busy ? "Menyimpan..." : "Simpan Perubahan Profil"}
          </button>
        </div>
      </form>
    </div>
  );
}
