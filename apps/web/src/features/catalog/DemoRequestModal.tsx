import { useEffect, useState } from "react";
import { Building2, Check, Copy, ExternalLink, MessageCircle, Send, Sparkles, User, X } from "lucide-react";
import type { Product } from "./CatalogView";
import {
  buildDemoRequestMessage,
  buildTelegramDemoUrl,
  buildWhatsAppDemoUrl,
  FALLBACK_ADMIN_TG,
  FALLBACK_ADMIN_WA,
} from "../../lib/demoConcierge";

interface Props {
  product: Product | null;
  onClose: () => void;
}

export function DemoRequestModal({ product, onClose }: Props) {
  const [contactName, setContactName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [copied, setCopied] = useState(false);
  const [adminWa, setAdminWa] = useState(FALLBACK_ADMIN_WA);
  const [adminTg, setAdminTg] = useState(FALLBACK_ADMIN_TG);

  useEffect(() => {
    if (!product) return;
    fetch("/api/v1/public/settings")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (j?.success && j.data) {
          if (j.data.admin_whatsapp) setAdminWa(j.data.admin_whatsapp);
          if (j.data.admin_telegram) setAdminTg(j.data.admin_telegram);
        }
      })
      .catch((err) => console.warn("[DemoRequestModal] fetch fallback:", err));
  }, [product]);

  if (!product) return null;

  const payload = {
    productName: product.name,
    productSlug: product.slug,
    contactName,
    orgName,
    whatsappNumber: adminWa,
    telegramUsername: adminTg,
  };

  const waUrl = buildWhatsAppDemoUrl(payload);
  const tgUrl = buildTelegramDemoUrl(payload);
  const previewMessage = buildDemoRequestMessage(payload);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="zc-neo-card bg-white rounded-3xl w-full max-w-lg p-6 sm:p-7 space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog"
          className="absolute right-5 top-5 h-9 w-9 rounded-xl border-2 border-slate-950 bg-slate-100 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-2 pr-8">
          <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-black uppercase tracking-widest text-slate-950 bg-lime-300 border border-slate-950 px-3 py-1 rounded-full">
            <Sparkles className="h-3.5 w-3.5" /> LIVE DEMO &amp; KONSULTASI ADMIN
          </span>
          <h3 className="font-display text-2xl font-black text-slate-950">
            Ajukan Akses Demo {product.name}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Terhubung langsung dengan tim <span className="font-bold text-slate-950">ZEROCODE Studio</span> via WhatsApp atau Telegram untuk mendapatkan tautan demo interaktif sesuai skenario usaha/instansi Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono-code text-[11px] font-bold uppercase text-slate-700 mb-1">
              Nama Anda (Opsional)
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Nama panggilan / PIC"
                className="w-full rounded-xl border-2 border-slate-950 bg-slate-50 pl-9 pr-3 py-2 text-xs font-semibold focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono-code text-[11px] font-bold uppercase text-slate-700 mb-1">
              Nama Usaha / Instansi (Opsional)
            </label>
            <div className="relative">
              <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Nama sekolah / kafe / kantor"
                className="w-full rounded-xl border-2 border-slate-950 bg-slate-50 pl-9 pr-3 py-2 text-xs font-semibold focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-slate-950 bg-[#f4f3ee] p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[10px] font-black uppercase tracking-wider text-slate-600">
              PRATINJAU PESAN OTOMATIS
            </span>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1 font-mono-code text-[11px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
            >
              {copied ? <><Check className="h-3.5 w-3.5 text-emerald-600" /> Tersalin</> : <><Copy className="h-3.5 w-3.5" /> Salin Teks</>}
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed">
            {previewMessage}
          </pre>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="zc-neo-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black py-3.5 px-4 text-xs uppercase tracking-wide"
          >
            <MessageCircle className="h-4 w-4" /> Chat via WhatsApp
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={tgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="zc-neo-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black py-3.5 px-4 text-xs uppercase tracking-wide"
          >
            <Send className="h-4 w-4" /> Chat via Telegram
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
