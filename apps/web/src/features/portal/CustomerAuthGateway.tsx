import { useState } from "react";
import { ArrowLeft, Building2, CheckCircle2, KeyRound, Lock, Mail, Phone, ShieldCheck, User, UserPlus } from "lucide-react";
import { readApiError } from "../../lib/api";
import { saveCustomerSession, type CustomerSession } from "../../lib/customerSession";
import { CustomerPasswordResetForm } from "./CustomerPasswordResetForm";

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
  const [notice, setNotice] = useState("");
  const [forgotMode, setForgotMode] = useState(false);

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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 zc-neu-bg">
      <aside className="lg:col-span-5 bg-[#090d16] text-white border-b-2 lg:border-b-0 lg:border-r-2 border-slate-900 p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-75" />
        <div aria-hidden="true" className="animate-aurora pointer-events-none -top-16 -right-16 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl absolute" />
        <div className="relative z-10 space-y-6">
          <button type="button" onClick={onBackStore} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:text-lime-300 hover:border-lime-300/40 transition-colors cursor-pointer">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda ZEROCODE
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
        <div className="zc-neu-card zc-neu-stagger w-full max-w-xl rounded-[2rem] p-6 sm:p-9 space-y-5">
          {productName && (
            <div className="zc-neu-pill rounded-2xl px-4 py-3 text-xs text-slate-900">
              Lanjutkan pemesanan lisensi <strong>{productName}</strong> setelah {isRegister ? "mendaftarkan akun instansi" : "masuk ke akun Anda"}.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                {isRegister ? "Buat Akun Pelanggan" : "Masuk ke Portal Pelanggan"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isRegister ? "Daftarkan instansi atau usaha Anda untuk mulai memesan." : "Masukkan email dan kata sandi akun terdaftar."}
              </p>
            </div>
            <div className="zc-neu-inset inline-flex rounded-full p-1 text-xs font-bold">
              <button type="button" onClick={() => { onSwitchMode("login"); setForgotMode(false); setErr(""); setNotice(""); }} className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${!isRegister ? "zc-neu-btn-primary text-white" : "text-slate-600 hover:text-slate-900"}`}>
                Masuk
              </button>
              <button type="button" onClick={() => { onSwitchMode("register"); setForgotMode(false); setErr(""); setNotice(""); }} className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${isRegister ? "zc-neu-btn-primary text-white" : "text-slate-600 hover:text-slate-900"}`}>
                Daftar Baru
              </button>
            </div>
          </div>

          {notice && <div className="rounded-2xl bg-lime-100 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3.5 py-2.5 text-xs font-bold text-slate-900">{notice}</div>}
          {err && <div className="rounded-2xl bg-rose-50 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3.5 py-2.5 text-xs font-bold text-rose-700">{err}</div>}

          {forgotMode && !isRegister ? (
            <CustomerPasswordResetForm
              defaultEmail={email}
              onBackLogin={() => setForgotMode(false)}
              onRecovered={(recoveredEmail) => {
                setEmail(recoveredEmail);
                setPassword("");
                setForgotMode(false);
                setNotice("Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.");
              }}
            />
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Instansi / Usaha *</label>
                    <div className="relative">
                      <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
                      <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Masukkan nama sekolah atau usaha" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 whitespace-nowrap">Nama PIC *</label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
                      <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama lengkap PIC" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 whitespace-nowrap">Nomor WhatsApp *</label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
                      <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 whitespace-nowrap">Kota / Kabupaten *</label>
                    <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Kota atau kabupaten" className="zc-neu-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900" />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Alamat Email *</label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@instansi.id" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kata Sandi *</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
                </div>
              </div>
            </div>

            {!isRegister && (
              <div className="flex justify-end">
                <button type="button" onClick={() => { setForgotMode(true); setErr(""); setNotice(""); }} className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer">
                  Lupa kata sandi?
                </button>
              </div>
            )}

            <button disabled={busy} type="submit" className="zc-neu-btn-primary zc-shimmer-btn w-full rounded-2xl disabled:opacity-50 py-3.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer mt-2">
              {isRegister ? <UserPlus className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              {busy ? "Memproses..." : isRegister ? "Daftar & Masuk ke Portal" : "Masuk ke Portal Pelanggan"}
            </button>
          </form>
          )}
        </div>
      </main>
    </div>
  );
}
