import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { readApiError } from "../../lib/api";

export function AdminPasswordCard({ token }: { token: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (newPassword.trim().length < 12) {
      setNotice({ ok: false, msg: "Kata sandi baru minimal 12 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({ ok: false, msg: "Konfirmasi kata sandi baru tidak cocok." });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      if (!res.ok) {
        setNotice({ ok: false, msg: await readApiError(res, "Gagal mengubah kata sandi admin") });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice({ ok: true, msg: "Kata sandi Studio Admin berhasil diperbarui dan langsung berlaku." });
    } catch {
      setNotice({ ok: false, msg: "Terjadi kesalahan jaringan saat menghubungi server." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="zc-neu-card rounded-3xl p-6 sm:p-8 max-w-2xl space-y-5">
      <div className="space-y-1">
        <span className="zc-neu-pill inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">
          <ShieldCheck className="h-3 w-3" /> KEAMANAN CONTROL PLANE
        </span>
        <h2 className="font-display text-xl font-black text-slate-950">Ubah Kata Sandi Studio Admin</h2>
        <p className="text-xs sm:text-sm text-slate-600">
          Kata sandi baru disimpan terenkripsi menggunakan <span className="font-bold text-slate-900">Argon2id</span> dan langsung menggantikan kata sandi sebelumnya.
        </p>
      </div>

      {notice && (
        <div className={`rounded-2xl border-2 border-slate-950 px-4 py-3 text-xs font-bold flex items-center gap-2 ${notice.ok ? "bg-lime-300 text-slate-950" : "bg-rose-200 text-rose-950"}`}>
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice.msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-mono-code text-xs font-bold uppercase text-slate-800 mb-1.5">
            Kata Sandi Saat Ini
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan kata sandi saat ini"
              className="w-full rounded-2xl border-2 border-slate-950 bg-white pl-10 pr-11 py-2.5 text-sm font-bold focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              aria-label="Tampilkan atau sembunyikan kata sandi"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-mono-code text-xs font-bold uppercase text-slate-800 mb-1.5">
              Kata Sandi Baru (Min. 12)
            </label>
            <input
              type={show ? "text" : "password"}
              required
              minLength={12}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 12 karakter"
              className="w-full rounded-2xl border-2 border-slate-950 bg-white px-4 py-2.5 text-sm font-bold focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono-code text-xs font-bold uppercase text-slate-800 mb-1.5">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              type={show ? "text" : "password"}
              required
              minLength={12}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="w-full rounded-2xl border-2 border-slate-950 bg-white px-4 py-2.5 text-sm font-bold focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="zc-neu-btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-black uppercase tracking-wide text-white cursor-pointer disabled:opacity-60"
        >
          <KeyRound className="h-4 w-4 text-lime-300" />
          {saving ? "Menyimpan..." : "Perbarui Kata Sandi Admin"}
        </button>
      </form>
    </div>
  );
}
