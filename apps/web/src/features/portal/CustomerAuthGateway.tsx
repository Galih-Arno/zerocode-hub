import { useState } from "react";
import { ArrowLeft, Building2, CheckCircle2, KeyRound, Lock, Mail, Phone, ShieldCheck, User, UserPlus } from "lucide-react";
import { readApiError } from "../../lib/api";
import { saveCustomerSession, type CustomerSession } from "../../lib/customerSession";

interface Props {
  initialMode: "login" | "register";
  productName?: string;
  onSwitchMode: (mode: "login" | "register") => void;
  onAuthenticated: (session: CustomerSession) => void;
  onBackStore: () => void;
}

export function CustomerAuthGateway({
  initialMode,
  productName,
  onSwitchMode,
  onAuthenticated,
  onBackStore,
}: Props) {
  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState("COMMERCIAL");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const isRegister = initialMode === "register";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const url = isRegister ? "/api/v1/customer/register" : "/api/v1/customer/login";
      const payload = isRegister
        ? {
            org_name: orgName.trim(),
            org_type: orgType,
            full_name: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            city: city.trim(),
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      <aside className="lg:col-span-5 bg-[#07080F] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-75" />
        <div className="relative z-10 space-y-6">
          <button onClick={onBackStore} className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-lime-300 cursor-pointer">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda ZEROCODE
          </button>
          <div className="flex items-center gap-2.5 pt-2">
            <span className="font-mono-code text-3xl font-black text-lime-300">;</span>
            <div className="border-l border-white/20 pl-2.5">
              <span className="font-display font-black tracking-tight text-xl block leading-none">ZEROCODE</span>
              <span className="font-mono-code text-[10px] uppercase tracking-widest text-slate-400 mt-1 block">CUSTOMER PORTAL</span>
            </div>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black leading-tight">
            Satu Akun untuk Seluruh Lisensi &amp; Installer Resmi.
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Kelola serial key aktif, bukti pembayaran, faktur resmi, dan unduhan aplikasi terbaru instansi Anda dalam ruang kerja terpusat.
          </p>
          <ul className="space-y-3 pt-2 text-xs text-slate-200">
            <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-lime-300 shrink-0" /> Serial lisensi &amp; invoice A4 tersimpan permanen</li>
            <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" /> Akses unduhan paket installer resmi terverifikasi SHA-256</li>
            <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-fuchsia-300 shrink-0" /> Perpanjangan masa aktif paket langganan dalam satu klik</li>
          </ul>
        </div>
        <div className="relative z-10 pt-8 border-t border-white/10 flex items-center gap-2 text-[11px] font-mono-code text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" /> Terenkripsi &amp; Terintegrasi dengan ZEROCODE Studio
        </div>
      </aside>

      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-9 shadow-sm space-y-5">
          {productName && (
            <div className="rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xs text-indigo-950">
              Lanjutkan pemesanan lisensi <strong>{productName}</strong> setelah {isRegister ? "mendaftarkan akun instansi" : "masuk ke akun Anda"}.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-950">
                {isRegister ? "Buat Akun Pelanggan" : "Masuk ke Portal Pelanggan"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isRegister ? "Daftarkan instansi atau usaha Anda untuk mulai memesan." : "Masukkan email dan kata sandi akun terdaftar."}
              </p>
            </div>
            <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold">
              <button type="button" onClick={() => { onSwitchMode("login"); setErr(""); }} className={`px-3.5 py-1.5 rounded-full cursor-pointer ${!isRegister ? "bg-slate-950 text-white" : "text-slate-600"}`}>
                Masuk
              </button>
              <button type="button" onClick={() => { onSwitchMode("register"); setErr(""); }} className={`px-3.5 py-1.5 rounded-full cursor-pointer ${isRegister ? "bg-slate-950 text-white" : "text-slate-600"}`}>
                Daftar Baru
              </button>
            </div>
          </div>

          {err && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">{err}</div>}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegister && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Instansi / Usaha *</label>
                    <div className="relative">
                      <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                      <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Masukkan nama sekolah atau usaha" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Penanggung Jawab *</label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                      <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama lengkap PIC" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp *</label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                      <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kota / Kabupaten *</label>
                    <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Kota atau kabupaten" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Email *</label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@instansi.id" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi *</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
              </div>
            </div>

            <button disabled={busy} type="submit" className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-3.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
              {isRegister ? <UserPlus className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              {busy ? "Memproses..." : isRegister ? "Daftar & Masuk ke Portal" : "Masuk ke Portal Pelanggan"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
