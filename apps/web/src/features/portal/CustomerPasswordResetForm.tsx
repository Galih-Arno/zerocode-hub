import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, Lock, Mail } from "lucide-react";
import { readApiError } from "../../lib/api";

interface Props {
  defaultEmail?: string;
  onBackLogin: () => void;
  onRecovered: (email: string) => void;
}

export function CustomerPasswordResetForm({ defaultEmail = "", onBackLogin, onRecovered }: Props) {
  const [email, setEmail] = useState(defaultEmail);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");

  const handleRequestCode = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setInfo("");
    try {
      const res = await fetch("/api/v1/customer/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(await readApiError(res, "Gagal meminta kode pemulihan"));
      }
      if (json.reset_token) {
        setResetToken(json.reset_token);
      }
      setInfo(json.message || "Kode pemulihan berlaku 15 menit.");
      setStep("confirm");
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReset = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/v1/customer/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          reset_token: resetToken.trim().toUpperCase(),
          new_password: newPassword,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(await readApiError(res, "Gagal mengatur ulang kata sandi"));
      }
      onRecovered(email.trim());
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBackLogin} className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline cursor-pointer">
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Halaman Masuk
      </button>

      {err && <div className="rounded-2xl bg-rose-50 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3.5 py-2.5 text-xs font-bold text-rose-700">{err}</div>}
      {info && (
        <div className="rounded-2xl bg-lime-100 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] px-3.5 py-2.5 text-xs font-bold text-slate-900 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{info}</span>
        </div>
      )}

      {step === "request" ? (
        <form onSubmit={handleRequestCode} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Akun Pelanggan Terdaftar *</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@instansi.id" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
            </div>
          </div>
          <button disabled={busy} type="submit" className="zc-neu-btn-primary w-full rounded-2xl py-3 text-xs font-bold cursor-pointer">
            {busy ? "Membuat Kode Pemulihan..." : "Minta Kode Pemulihan (15 Menit)"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleConfirmReset} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kode Pemulihan (RST-...) *</label>
            <div className="relative">
              <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input required value={resetToken} onChange={(e) => setResetToken(e.target.value.toUpperCase())} placeholder="RST-XXXXXXXXXXXX" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 font-mono-code text-sm font-bold text-slate-900 uppercase" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kata Sandi Baru *</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input required type="password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimal 6 karakter" className="zc-neu-inset w-full rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900" />
            </div>
          </div>
          <button disabled={busy} type="submit" className="zc-neu-btn-primary w-full rounded-2xl py-3 text-xs font-bold cursor-pointer">
            {busy ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
          </button>
        </form>
      )}
    </div>
  );
}
