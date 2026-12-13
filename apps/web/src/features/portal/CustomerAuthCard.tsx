import { useState } from "react";
import { Building2, KeyRound, Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { readApiError } from "../../lib/api";
import { saveCustomerSession, type CustomerSession } from "../../lib/customerSession";

interface Props {
  compact?: boolean;
  onAuthenticated: (session: CustomerSession) => void;
}

export function CustomerAuthCard({ compact = false, onAuthenticated }: Props) {
  const [mode, setMode] = useState<"register" | "login">("register");
  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState("COMMERCIAL");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const url = mode === "register" ? "/api/v1/customer/register" : "/api/v1/customer/login";
      const payload = mode === "register"
        ? {
            org_name: orgName.trim(),
            org_type: orgType,
            full_name: compact ? orgName.trim() : fullName.trim(),
            email: email.trim(),
            phone: compact ? "-" : phone.trim(),
            password,
            city: compact ? "" : city.trim(),
          }
        : { email: email.trim(), password };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(await readApiError(res, "Autentikasi pelanggan gagal"));
      }
      const session: CustomerSession = { token: json.data.token, user: json.data.user };
      saveCustomerSession(session);
      onAuthenticated(session);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`zc-neu-card zc-neu-stagger rounded-3xl ${compact ? "p-5" : "p-6 sm:p-8"} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="zc-neu-pill inline-block rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-slate-900">
            AKUN PELANGGAN
          </span>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-950 mt-1.5">
            {mode === "register" ? "Buat Akun Baru" : "Masuk ke Akun"}
          </h3>
        </div>
        <div className="zc-neu-inset inline-flex rounded-full p-1 text-xs font-bold">
          <button type="button" onClick={() => { setMode("register"); setErr(""); }} className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${mode === "register" ? "zc-neu-btn-primary text-white" : "text-slate-600 hover:text-slate-950"}`}>
            Daftar Baru
          </button>
          <button type="button" onClick={() => { setMode("login"); setErr(""); }} className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${mode === "login" ? "zc-neu-btn-primary text-white" : "text-slate-600 hover:text-slate-950"}`}>
            Masuk Akun
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-600">
        Gunakan akun pelanggan untuk mengelola lisensi aktif, riwayat pesanan, invoice resmi, dan unduhan aplikasi dalam satu portal.
      </p>

      {err && <div className="rounded-xl bg-rose-50 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3.5 py-2.5 text-xs font-bold text-rose-700">{err}</div>}

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === "register" && (
          <>
            <div className={compact ? "" : "grid grid-cols-1 sm:grid-cols-2 gap-3"}>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Nama Instansi / Usaha *</label>
                <div className="relative">
                  <Building2 className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
                  <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Masukkan nama sekolah, usaha, atau instansi" className="zc-neu-inset w-full rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900" />
                </div>
              </div>
              {!compact && (
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Kategori Institusi *</label>
                  <select value={orgType} onChange={(e) => setOrgType(e.target.value)} className="zc-neu-inset w-full rounded-xl px-3 py-2 text-sm text-slate-900">
                    <option value="COMMERCIAL">Usaha / Ritel / F&amp;B</option>
                    <option value="CORPORATE">Perusahaan / Kantor</option>
                    <option value="SCHOOL">Sekolah / Lembaga Pendidikan</option>
                  </select>
                </div>
              )}
            </div>

            {!compact && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Nama Penanggung Jawab *</label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
                    <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Masukkan nama lengkap" className="zc-neu-inset w-full rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Nomor WhatsApp *</label>
                  <div className="relative">
                    <Phone className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
                    <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Masukkan nomor WhatsApp aktif" className="zc-neu-inset w-full rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Kota / Kabupaten *</label>
                  <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Masukkan kota atau kabupaten" className="zc-neu-inset w-full rounded-xl px-3 py-2 text-sm text-slate-900" />
                </div>
              </div>
            )}
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Alamat Email *</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Masukkan alamat email aktif" className="zc-neu-inset w-full rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Kata Sandi *</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
              <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="zc-neu-inset w-full rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900" />
            </div>
          </div>
        </div>

        <button disabled={busy} type="submit" className="zc-neu-btn-primary w-full rounded-2xl disabled:opacity-50 py-3 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
          {mode === "register" ? <UserPlus className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
          {busy ? "Memproses..." : mode === "register" ? "Daftar & Lanjutkan" : "Masuk ke Portal"}
        </button>
      </form>
    </div>
  );
}
