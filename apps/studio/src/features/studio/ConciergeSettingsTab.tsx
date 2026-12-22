import { useEffect, useState } from "react";
import { CheckCircle2, MessageCircle, Save, Send } from "lucide-react";
import { AdminPasswordCard } from "./AdminPasswordCard";

export function ConciergeSettingsTab({ token }: { token: string }) {
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    fetch("/api/v1/public/settings")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (j?.success && j.data) {
          setWhatsapp(j.data.admin_whatsapp || "");
          setTelegram(j.data.admin_telegram || "");
        }
      })
      .catch((err) => console.warn("[ConciergeSettingsTab] fetch fallback:", err));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ admin_whatsapp: whatsapp, admin_telegram: telegram }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error || "Gagal menyimpan pengaturan kontak");
      }
      setWhatsapp(json.data.admin_whatsapp);
      setTelegram(json.data.admin_telegram);
      setNotice({ ok: true, msg: "Kontak WhatsApp & Telegram berhasil diperbarui untuk etalase publik." });
    } catch (err) {
      setNotice({ ok: false, msg: err instanceof Error ? err.message : "Terjadi kesalahan jaringan" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start w-full">
    <div className="zc-neu-card rounded-3xl p-6 sm:p-8 w-full space-y-6">
      <div className="space-y-1">
        <span className="zc-neu-pill inline-block rounded-full px-3 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-indigo-600">
          DEMO CONCIERGE &amp; LEAD CAPTURE
        </span>
        <h2 className="font-display text-xl font-black text-slate-950">Kontak Admin WhatsApp &amp; Telegram</h2>
        <p className="text-xs sm:text-sm text-slate-600">
          Nomor WhatsApp dan username Telegram di bawah ini menjadi tujuan otomatis saat calon pelanggan menekan tombol <span className="font-bold text-slate-950">Live Demo</span> di katalog utama.
        </p>
      </div>

      {notice && (
        <div className={`rounded-2xl border-2 border-slate-950 px-4 py-3 text-xs font-bold flex items-center gap-2 ${notice.ok ? "bg-lime-300 text-slate-950" : "bg-rose-200 text-rose-950"}`}>
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice.msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block font-mono-code text-xs font-bold uppercase text-slate-800 mb-1.5">
            Nomor WhatsApp Admin (Format 628...)
          </label>
          <div className="relative">
            <MessageCircle className="h-4 w-4 text-emerald-600 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="6281234567890"
              className="w-full rounded-2xl border-2 border-slate-950 bg-white pl-10 pr-4 py-2.5 text-sm font-bold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono-code text-xs font-bold uppercase text-slate-800 mb-1.5">
            Username Telegram Admin (Tanpa @)
          </label>
          <div className="relative">
            <Send className="h-4 w-4 text-sky-600 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              placeholder="zerocode_studio"
              className="w-full rounded-2xl border-2 border-slate-950 bg-white pl-10 pr-4 py-2.5 text-sm font-bold focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="zc-neu-btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-black uppercase tracking-wide text-white cursor-pointer disabled:opacity-60"
        >
          <Save className="h-4 w-4 text-lime-300" />
          {saving ? "Menyimpan..." : "Simpan Kontak Admin"}
        </button>
      </form>
    </div>
    <AdminPasswordCard token={token} />
    </div>
  );
}
