import { useState } from "react";
import { ImagePlus, Send } from "lucide-react";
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
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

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
        body: JSON.stringify({
          sender_bank: senderBank,
          sender_name: senderName,
          payment_proof_note: note,
          proof_image_data: imageData,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(await readApiError(res, "Gagal mengirim bukti pembayaran"));
      }
      onSuccess();
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
      <p className="text-xs font-bold text-slate-800">
        Unggah Bukti Transfer Resmi (BCA 8890-1122-3344 / BRI 0021-01-009988-50-1 a.n. ZEROCODE Software Studio)
      </p>
      {err && <p className="text-xs font-semibold text-rose-600">{err}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <select value={senderBank} onChange={(e) => setSenderBank(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
          <option value="BCA">Transfer dari Bank BCA</option>
          <option value="BRI">Transfer dari Bank BRI</option>
          <option value="MANDIRI">Transfer dari Bank Mandiri</option>
          <option value="BNI">Transfer dari Bank BNI</option>
          <option value="BSI">Transfer dari Bank BSI</option>
          <option value="QRIS / E-WALLET">QRIS / Dana / OVO / GoPay</option>
        </select>
        <input required value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="Nama Pemilik Rekening Pengirim *" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none" />
      </div>

      <input required value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan Referensi / Jam Transfer (Misal: Ref 992811 pukul 14:15) *" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none" />

      <label className="flex items-center justify-between gap-2 rounded-xl border-2 border-dashed border-indigo-300 bg-white px-3.5 py-2.5 cursor-pointer hover:bg-indigo-50/40">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700">
          <ImagePlus className="h-4 w-4 shrink-0" />
          {fileName ? `Terlampir: ${fileName}` : "Pilih Foto Struk / Screenshot Mutasi (JPG, PNG, WEBP, PDF • Maks 5MB) *"}
        </span>
        <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={handleFile} className="hidden" />
      </label>

      <button type="submit" disabled={busy} className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2.5 text-xs font-bold cursor-pointer">
        <Send className="h-3.5 w-3.5" /> {busy ? "Mengunggah Bukti Transfer..." : "Kirim Bukti Transfer & Ajukan Aktivasi"}
      </button>
    </form>
  );
}
