import { useState, type FormEvent } from "react";
import { ShieldCheck, Eye, EyeOff, Sparkles } from "lucide-react";

export function StudioLoginForm({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [email, setEmail] = useState("admin@zerocode.id");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      return setErr(json.message || "Email atau kata sandi admin salah");
    }
    localStorage.setItem("zc_admin_token", json.token);
    onSuccess(json.token);
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] w-full flex items-center justify-center px-4 py-12 bg-gradient-to-b from-slate-100 to-slate-50">
      <form onSubmit={handleLogin} className="animate-fade-up w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-slate-950 font-black text-xl">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
            </div>
            Studio Admin
          </div>
          <button
            type="button"
            onClick={() => { setEmail("admin@zerocode.id"); setPassword("zerocode2026"); }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            title="Isi otomatis kredensial default lokal"
          >
            <Sparkles className="h-3 w-3" /> Isi Default Lokal
          </button>
        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          Portal kendali internal ZEROCODE untuk mengelola katalog produk komersial, aktivasi lisensi klien, dan penagihan.
        </p>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Email Administrator</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Kata Sandi</label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi (.env)"
              className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 pr-10 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {err && <p className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">{err}</p>}

        <button type="submit" className="w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-md">
          Masuk ke Studio Admin
        </button>
      </form>
    </div>
  );
}
