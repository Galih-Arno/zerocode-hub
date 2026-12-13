import { useState, type FormEvent } from "react";
import { ShieldCheck, Eye, EyeOff, Terminal } from "lucide-react";

export function StudioLoginForm({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setErr(json.message || "Kredensial administrator tidak valid.");
        return;
      }
      localStorage.setItem("zc_admin_token", json.token);
      onSuccess(json.token);
    } catch {
      setErr("Tidak dapat terhubung ke layanan autentikasi Studio.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full flex items-center justify-center px-4 py-12">
      <form onSubmit={handleLogin} className="zc-neu-card zc-neu-stagger w-full max-w-md rounded-[2rem] p-8 space-y-5">
        <div className="flex items-center gap-3.5 border-b border-slate-300/60 pb-4">
          <div className="zc-neu-btn h-12 w-12 rounded-2xl flex items-center justify-center text-indigo-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="zc-neu-pill inline-block rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">
              RESTRICTED ACCESS
            </span>
            <h2 className="font-display text-xl font-extrabold text-slate-900 mt-1">Studio Control Plane</h2>
          </div>
        </div>

        <p className="zc-neu-inset rounded-2xl px-4 py-3 text-xs leading-relaxed text-slate-600">
          Otorisasi khusus tim internal ZEROCODE. Seluruh percobaan akses dicatat pada log audit keamanan.
        </p>

        <div>
          <label className="block font-mono-code text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Email Administrator
          </label>
          <input
            type="email"
            required
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Masukkan email administrator"
            className="zc-neu-inset w-full rounded-xl text-slate-900 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block font-mono-code text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Kata Sandi
          </label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="zc-neu-inset w-full rounded-xl text-slate-900 px-3.5 py-2.5 pr-10 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2.5 text-slate-500 hover:text-indigo-600 cursor-pointer"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {err && <p className="zc-neu-inset rounded-xl px-3.5 py-2.5 text-xs font-bold text-rose-700">{err}</p>}

        <button
          type="submit"
          disabled={busy}
          className="zc-neu-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold disabled:opacity-50 cursor-pointer"
        >
          <Terminal className="h-4 w-4" /> {busy ? "Memverifikasi..." : "Masuk ke Control Plane"}
        </button>
      </form>
    </div>
  );
}
