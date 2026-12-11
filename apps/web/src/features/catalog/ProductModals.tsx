import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Cpu, ExternalLink, Send, X } from "lucide-react";
import type { Product } from "./CatalogView";

export function ProductSpecModal({
  product,
  onClose,
  onRequestQuote,
}: {
  product: Product | null;
  onClose: () => void;
  onRequestQuote: (p: Product) => void;
}) {
  if (!product) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="animate-fade-up w-full max-w-xl rounded-2xl border border-violet-400/40 bg-[#0c101b] p-6 sm:p-8 shadow-[0_25px_70px_rgba(139,92,246,0.35)] space-y-5 text-slate-100">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase text-cyan-300">
              <Cpu className="h-3.5 w-3.5" /> MODULE_SPEC // {product.slug}
            </span>
            <h3 className="font-display text-2xl font-bold text-white mt-1">{product.name}</h3>
            <p className="text-sm font-semibold text-violet-300">{product.tagline}</p>
          </div>
          <button onClick={onClose} className="rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-violet-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-200 bg-[#07090e] p-4 rounded-xl border border-slate-800">
          {product.description}
        </p>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-3.5">
            <p className="font-mono-code font-bold text-violet-300">SKEMA CLOUD SAAS</p>
            <p className="text-slate-300 mt-1">Hosting terkelola, SSL otomatis, dan pembaruan fitur berkala tanpa server fisik.</p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5">
            <p className="font-mono-code font-bold text-emerald-300">SKEMA ON-PREMISE</p>
            <p className="text-slate-300 mt-1">Instalasi di server lokal instansi/outlet dengan lisensi permanen &amp; akses penuh.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          {product.demo_url && (
            <a
              href={product.demo_url}
              target="_blank"
              rel="noreferrer"
              className="cyber-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200"
            >
              Live Demo <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            onClick={() => {
              const target = product;
              onClose();
              onRequestQuote(target);
            }}
            className="cyber-btn inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 px-5 py-2 text-xs font-bold text-white"
          >
            Ajukan Penawaran <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function QuotationRequestModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const [orgName, setOrgName] = useState("");
  const [picName, setPicName] = useState("");
  const [picContact, setPicContact] = useState("");
  const [planType, setPlanType] = useState("Cloud SaaS Tahunan");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [quoteTicket, setQuoteTicket] = useState<string | null>(null);

  if (!product) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          org_name: orgName,
          pic_name: picName,
          pic_contact: picContact,
          product_slug: product.slug,
          product_name: product.name,
          plan_type: planType,
          notes,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) setQuoteTicket(json.data.quote_number);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="animate-fade-up w-full max-w-lg rounded-2xl border border-violet-400/40 bg-[#0c101b] p-6 sm:p-8 shadow-[0_25px_70px_rgba(139,92,246,0.35)] space-y-5 text-slate-100">
        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase text-emerald-400">// QUOTATION_REQUEST</span>
            <h3 className="font-display text-xl font-bold text-white mt-0.5">{product.name}</h3>
          </div>
          <button onClick={onClose} className="rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-violet-400">
            <X className="h-4 w-4" />
          </button>
        </div>

        {quoteTicket ? (
          <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 p-5 text-center space-y-2.5">
            <CheckCircle2 className="h-9 w-9 text-emerald-400 mx-auto" />
            <div className="inline-block rounded-lg bg-[#07090e] border border-emerald-400/40 px-3 py-1 font-mono-code text-xs font-bold text-emerald-300">
              TIKET: {quoteTicket}
            </div>
            <p className="font-display font-bold text-white">Permintaan Penawaran Tersimpan</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Tim ZEROCODE telah menerima tiket <strong className="text-emerald-300">{quoteTicket}</strong> untuk <strong>{product.name}</strong> ({planType}) atas nama <strong>{orgName}</strong> dan akan segera menghubungi <strong>{picContact}</strong>.
            </p>
            <button onClick={onClose} className="cyber-btn mt-2 rounded-xl bg-violet-600 px-5 py-2 font-mono-code text-xs font-bold text-white">
              TUTUP
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block font-mono-code text-xs font-bold text-slate-300 mb-1">NAMA INSTANSI / SEKOLAH / USAHA</label>
              <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Contoh: SMK PGRI Pasir Sakti / Kopi Senja" className="w-full rounded-xl border border-slate-700 bg-[#07090e] px-3.5 py-2 text-sm text-white focus:border-violet-400 focus:outline-none" />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-code text-xs font-bold text-slate-300 mb-1">NAMA PIC</label>
                <input required value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Penanggung jawab" className="w-full rounded-xl border border-slate-700 bg-[#07090e] px-3.5 py-2 text-sm text-white focus:border-violet-400 focus:outline-none" />
              </div>
              <div>
                <label className="block font-mono-code text-xs font-bold text-slate-300 mb-1">WHATSAPP / EMAIL</label>
                <input required value={picContact} onChange={(e) => setPicContact(e.target.value)} placeholder="0812... / email@..." className="w-full rounded-xl border border-slate-700 bg-[#07090e] px-3.5 py-2 text-sm text-white focus:border-violet-400 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block font-mono-code text-xs font-bold text-slate-300 mb-1">SKEMA LISENSI</label>
              <select value={planType} onChange={(e) => setPlanType(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#07090e] px-3.5 py-2 text-sm text-white focus:border-violet-400 focus:outline-none">
                <option value="Cloud SaaS Tahunan">Cloud SaaS Tahunan (Terima Beres + Server)</option>
                <option value="Jual Putus On-Premise">Jual Putus On-Premise (Instalasi Server Lokal)</option>
                <option value="Uji Coba / Demo Sandbox">Uji Coba / Demo Sandbox</option>
              </select>
            </div>
            <div>
              <label className="block font-mono-code text-xs font-bold text-slate-300 mb-1">CATATAN KEBUTUHAN (OPSIONAL)</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Jumlah siswa / cabang kasir / target implementasi" className="w-full rounded-xl border border-slate-700 bg-[#07090e] px-3.5 py-2 text-sm text-white focus:border-violet-400 focus:outline-none" />
            </div>
            <button disabled={submitting} type="submit" className="cyber-btn w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 py-2.5 text-sm font-bold text-white disabled:opacity-50">
              <Send className="h-4 w-4" /> {submitting ? "Mengirim..." : "Kirim Permintaan Penawaran"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
