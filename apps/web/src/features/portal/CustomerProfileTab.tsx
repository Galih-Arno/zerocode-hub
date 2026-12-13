import { useState } from "react";
import { Building2, CheckCircle2, MapPin, Phone, Save, User } from "lucide-react";
import { readApiError } from "../../lib/api";
import { saveCustomerSession, type CustomerSession } from "../../lib/customerSession";

interface Props {
  session: CustomerSession;
  onUpdated: (session: CustomerSession) => void;
}

export function CustomerProfileTab({ session, onUpdated }: Props) {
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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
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
        throw new Error(await readApiError(res, "Gagal menyimpan profil instansi"));
      }
      const nextSession: CustomerSession = { token: session.token, user: json.data };
      saveCustomerSession(nextSession);
      onUpdated(nextSession);
      setSaved(true);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5">
      <div>
        <span className="font-mono-code text-[11px] font-bold uppercase tracking-widest text-indigo-600">PROFIL INSTANSI &amp; PIC</span>
        <h2 className="font-display text-xl font-extrabold text-slate-950 mt-1">Identitas Organisasi &amp; Penanggung Jawab</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Data ini digunakan otomatis pada dokumen invoice A4, sertifikat lisensi, dan pemesanan paket berikutnya.
        </p>
      </div>

      {err && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">{err}</div>}
      {saved && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Profil instansi dan penanggung jawab berhasil diperbarui.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Instansi / Sekolah / Usaha *</label>
          <div className="relative">
            <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Masukkan nama instansi atau usaha" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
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
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Masukkan nomor WhatsApp aktif" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Kota / Kabupaten *</label>
          <div className="relative">
            <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Masukkan kota atau kabupaten" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <span className="text-xs text-slate-400 font-mono-code">Email Akun: {session.user.email}</span>
        <button disabled={busy} type="submit" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white cursor-pointer">
          <Save className="h-3.5 w-3.5" /> {busy ? "Menyimpan..." : "Simpan Perubahan Profil"}
        </button>
      </div>
    </form>
  );
}
