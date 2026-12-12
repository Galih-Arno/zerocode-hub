import { useState, type FormEvent } from "react";
import { ShieldCheck, Eye, EyeOff, Sparkles, Terminal } from "lucide-react";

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
    <div className="min-h-[calc(100vh-8rem)] w-full flex items-center justify-center px-4 py-12">
      <form onSubmit={handleLogin} className="animate-fade-up ag-card w-full max-w-md rounded-2xl p-8 space-y-5">
        <div className="flex items-center justify-between border-b-2 border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl border-2 border-slate-200 bg-slate-950 flex items-center justify-center text-emerald-400 shadow-[2px_2px_0px_#1c2420]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">
                // AUTH_GATEWAY
              </span>
              <h2 className="font-display text-xl font-bold text-slate-950">Studio Control Plane</h2>
            </div>
          </div>
          {(window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && (
          <button
            type="button"
            onClick={() => { setEmail("admin@zerocode.id"); setErr("Email admin terisi. Masukkan kata sandi dari .env lokal."); }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-amber-100 px-2.5 py-1 font-mono-code text-[10px] font-bold text-slate-950 hover:bg-amber-200 transition-colors"
            title="Isi otomatis email admin lokal"
          >
            <Sparkles className="h-3 w-3 text-amber-700" /> DEV AUTOFILL
          </button>
          )}
        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          Otorisasi internal ZEROCODE untuk mengelola katalog produk, memproses penawaran masuk, menerbitkan invoice A4, dan aktivasi lisensi klien.
        </p>

        <div>
          <label className="block font-mono-code text-xs font-bold uppercase tracking-wider text-slate-950 mb-1.5">Email Administrator</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border-2 border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono-code text-xs font-bold uppercase tracking-wider text-slate-950 mb-1.5">Kata Sandi</label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi (.env)"
              className="w-full rounded-lg border-2 border-slate-300 bg-white text-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 pr-10 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-950"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {err && <p className="rounded-lg bg-rose-50 border-2 border-rose-600 px-3.5 py-2 text-xs font-bold text-rose-700">{err}</p>}

        <button type="submit" className="ag-btn w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 py-3 text-sm font-bold text-white hover:bg-indigo-600 hover:text-white">
          <Terminal className="h-4 w-4" /> Masuk ke Control Plane
        </button>
      </form>
    </div>
  );
}
