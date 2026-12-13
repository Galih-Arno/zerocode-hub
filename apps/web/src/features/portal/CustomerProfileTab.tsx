import { useState } from "react";
import { Building2, CheckCircle2, KeyRound, Lock, MapPin, Phone, Save, User } from "lucide-react";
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

  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [passBusy, setPassBusy] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setSaved(false);
    try {
      const res = await fetch("/api/v1/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ org_name: orgName.trim(), org_type: orgType, full_name: fullName.trim(), phone: phone.trim(), city: city.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(await readApiError(res, "Gagal menyimpan profil instansi"));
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

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassBusy(true);
    setPassMsg(null);
    try {
      const res = await fetch("/api/v1/customer/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ current_password: curPass, new_password: newPass }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(await readApiError(res, "Gagal memperbarui kata sandi"));
      setCurPass("");
      setNewPass("");
      setPassMsg({ ok: true, text: "Kata sandi akun berhasil diperbarui." });
    } catch (ex: unknown) {
      setPassMsg({ ok: false, text: ex instanceof Error ? ex.message : "Terjadi kesalahan" });
    } finally {
      setPassBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="zc-neu-card zc-neu-stagger rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <span className="zc-neu-pill inline-block rounded-full px-3 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">PROFIL INSTANSI &amp; PIC</span>
          <h2 className="font-display text-xl font-extrabold text-slate-900 mt-2">Identitas Organisasi &amp; Penanggung Jawab</h2>
          <p className="text-xs text-slate-600 mt-0.5">Data ini digunakan otomatis pada dokumen invoice A4, sertifikat lisensi, dan direktori mitra.</p>
        </div>

        {err && <div className="zc-neu-inset rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-rose-700">{err}</div>}
        {saved && (
          <div className="zc-neu-inset rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Profil instansi dan penanggung jawab berhasil diperbarui.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Instansi / Sekolah / Usaha *</label>
            <div className="relative">
              <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kategori Institusi *</label>
            <select value={orgType} onChange={(e) => setOrgType(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900">
              <option value="COMMERCIAL">Usaha / Ritel / F&amp;B</option>
              <option value="CORPORATE">Perusahaan / Kantor</option>
              <option value="SCHOOL">Sekolah / Lembaga Pendidikan</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Penanggung Jawab (PIC) *</label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nomor WhatsApp Aktif *</label>
            <div className="relative">
              <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kota / Kabupaten *</label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input required value={city} onChange={(e) => setCity(e.target.value)} className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-300/60">
          <span className="text-xs text-slate-500 font-mono-code">Email Akun: {session.user.email}</span>
          <button disabled={busy} type="submit" className="zc-neu-btn-primary zc-shimmer-btn inline-flex items-center gap-2 rounded-xl disabled:opacity-50 px-5 py-2.5 text-xs font-bold cursor-pointer">
            <Save className="h-3.5 w-3.5" /> {busy ? "Menyimpan..." : "Simpan Perubahan Profil"}
          </button>
        </div>
      </form>

      <form onSubmit={handlePassword} className="zc-neu-card zc-neu-stagger rounded-3xl p-6 sm:p-8 space-y-4">
        <div>
          <span className="zc-neu-pill inline-block rounded-full px-3 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">KEAMANAN AKUN</span>
          <h3 className="font-display text-lg font-extrabold text-slate-900 mt-2">Ubah Kata Sandi Portal</h3>
        </div>
        {passMsg && (
          <div className={`zc-neu-inset rounded-2xl px-3.5 py-2.5 text-xs font-semibold ${passMsg.ok ? "text-emerald-800" : "text-rose-700"}`}>
            {passMsg.text}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input required type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} placeholder="Kata sandi saat ini *" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
          </div>
          <div className="relative">
            <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input required type="password" minLength={8} value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="Kata sandi baru (minimal 8 karakter) *" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
          </div>
        </div>
        <div className="flex justify-end">
          <button disabled={passBusy} type="submit" className="zc-neu-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-slate-800 hover:text-indigo-600 cursor-pointer">
            <KeyRound className="h-3.5 w-3.5" /> {passBusy ? "Memperbarui..." : "Perbarui Kata Sandi"}
          </button>
        </div>
      </form>
    </div>
  );
}
