import { STUDIO_BANK_ACCOUNTS } from "../../lib/paymentAccounts";
import { useState } from "react";
import { Check, Copy, ImagePlus, Send } from "lucide-react";
import { readApiError } from "../../lib/api";
import { fileToDataUrl } from "../../lib/customerSession";

interface Props {
  orderNumber: string;
  token: string;
  onSuccess: () => void;
}

export function PaymentProofForm({ orderNumber, token, onSuccess }: Props) {
  const [senderBank, setSenderBank] = useState("BCA");
  const [senderName, setSenderName] = useState("");
  const [note, setNote] = useState("");
  const [fileName, setFileName] = useState("");
  const [imageData, setImageData] = useState("");
  const [copiedBank, setCopiedBank] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const copyRek = (label: string, num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedBank(label);
    setTimeout(() => setCopiedBank(""), 1800);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    try {
      const dataUrl = await fileToDataUrl(file);
      setImageData(dataUrl);
      setFileName(file.name);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "File tidak valid");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageData) {
      setErr("Silakan lampirkan foto/screenshot atau PDF bukti transfer terlebih dahulu.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const res = await fetch(`/api/v1/orders/${encodeURIComponent(orderNumber)}/confirm-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ sender_bank: senderBank, sender_name: senderName, payment_proof_note: note, proof_image_data: imageData }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(await readApiError(res, "Gagal mengirim bukti pembayaran"));
      onSuccess();
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="zc-neu-inset rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-800">Rekening Tujuan a.n. ZEROCODE Software Studio:</p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => copyRek("BCA", STUDIO_BANK_ACCOUNTS.BCA.digits)} className="zc-neu-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono-code text-[11px] font-bold text-indigo-700 cursor-pointer">
            {copiedBank === "BCA" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />} BCA {STUDIO_BANK_ACCOUNTS.BCA.number}
          </button>
          <button type="button" onClick={() => copyRek("BRI", STUDIO_BANK_ACCOUNTS.BRI.digits)} className="zc-neu-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono-code text-[11px] font-bold text-indigo-700 cursor-pointer">
            {copiedBank === "BRI" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />} BRI {STUDIO_BANK_ACCOUNTS.BRI.number}
          </button>
        </div>
      </div>

      {err && <p className="text-xs font-semibold text-rose-700">{err}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <select value={senderBank} onChange={(e) => setSenderBank(e.target.value)} className="zc-neu-inset rounded-xl px-3 py-2 text-xs font-semibold text-slate-900">
          <option value="BCA">Transfer dari Bank BCA</option>
          <option value="BRI">Transfer dari Bank BRI</option>
          <option value="MANDIRI">Transfer dari Bank Mandiri</option>
          <option value="BNI">Transfer dari Bank BNI</option>
          <option value="BSI">Transfer dari Bank BSI</option>
          <option value="QRIS / E-WALLET">QRIS / Dana / OVO / GoPay</option>
        </select>
        <input required value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="Nama Pemilik Rekening Pengirim *" className="zc-neu-inset rounded-xl px-3 py-2 text-xs text-slate-900" />
      </div>

      <input required value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan Referensi / Jam Transfer (Misal: Ref 992811 pukul 14:15) *" className="zc-neu-inset w-full rounded-xl px-3 py-2 text-xs text-slate-900" />

      <label className="zc-neu-btn flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700">
          <ImagePlus className="h-4 w-4 shrink-0" />
          {fileName ? `Terlampir: ${fileName}` : "Pilih Foto Struk / Screenshot Mutasi (JPG, PNG, WEBP, PDF • Maks 5MB) *"}
        </span>
        <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={handleFile} className="hidden" />
      </label>

      <button type="submit" disabled={busy} className="zc-neu-btn-primary zc-shimmer-btn w-full inline-flex items-center justify-center gap-1.5 rounded-xl disabled:opacity-50 px-4 py-2.5 text-xs font-bold cursor-pointer">
        <Send className="h-3.5 w-3.5" /> {busy ? "Mengunggah Bukti Transfer..." : "Kirim Bukti Transfer & Ajukan Aktivasi"}
      </button>
    </form>
  );
}
