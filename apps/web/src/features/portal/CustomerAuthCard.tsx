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
        ? { org_name: orgName, org_type: orgType, full_name: fullName, email, phone, password, city }
        : { email, password };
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
    <div className={`rounded-3xl border border-slate-200 bg-white ${compact ? "p-5" : "p-6 sm:p-8 shadow-sm"} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">// CUSTOMER_ACCOUNT_REQUIRED</span>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
            {mode === "register" ? "Buat Akun Institusi / Pelanggan" : "Masuk ke Akun Pelanggan"}
          </h3>
        </div>
        <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold">
          <button type="button" onClick={() => { setMode("register"); setErr(""); }} className={`px-3.5 py-1.5 rounded-full transition-colors ${mode === "register" ? "bg-slate-950 text-white" : "text-slate-600"}`}>
            Daftar Baru
          </button>
          <button type="button" onClick={() => { setMode("login"); setErr(""); }} className={`px-3.5 py-1.5 rounded-full transition-colors ${mode === "login" ? "bg-slate-950 text-white" : "text-slate-600"}`}>
            Sudah Punya Akun
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-600">
        Akun pelanggan menjamin seluruh riwayat pesanan, Serial License Key, installer aplikasi, dan salinan invoice tersimpan permanen di portal Anda.
      </p>

      {err && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">{err}</div>}

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === "register" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Usaha / Sekolah / Kantor *</label>
                <div className="relative">
                  <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Contoh: Kopi Senja / SMKN 1" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori Institusi *</label>
                <select value={orgType} onChange={(e) => setOrgType(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none">
                  <option value="COMMERCIAL">Usaha / Kafe / Karaoke / UMKM</option>
                  <option value="CORPORATE">Perusahaan / Kantor</option>
                  <option value="SCHOOL">Sekolah / Lembaga Pendidikan</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama PIC *</label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama Lengkap" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp *</label>
                <div className="relative">
                  <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812..." className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kota / Kab *</label>
                <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lampung Timur" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Resmi PIC *</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pic@instansi.id" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi Akun *</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
            </div>
          </div>
        </div>

        <button disabled={busy} type="submit" className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-3 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
          {mode === "register" ? <UserPlus className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
          {busy ? "Memproses Akun..." : mode === "register" ? "Daftar & Lanjutkan" : "Masuk ke Portal"}
        </button>
      </form>
    </div>
  );
}
