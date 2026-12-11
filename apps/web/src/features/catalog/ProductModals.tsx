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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1412]/75 backdrop-blur-xs p-4">
      <div className="animate-fade-up w-full max-w-xl rounded-2xl border-2 border-[#1c2420] bg-[#fffdf9] p-6 sm:p-8 shadow-[8px_8px_0px_#1c2420] space-y-5">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#1c2420] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase text-emerald-700">
              <Cpu className="h-3.5 w-3.5" /> MODULE_SPEC // {product.slug}
            </span>
            <h3 className="font-display text-2xl font-bold text-[#161d1a] mt-1">{product.name}</h3>
            <p className="text-sm font-semibold text-slate-600">{product.tagline}</p>
          </div>
          <button onClick={onClose} className="rounded-lg border border-[#1c2420] p-1.5 hover:bg-amber-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-800 bg-[#f6f3eb] p-4 rounded-xl border border-[#1c2420]">
          {product.description}
        </p>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="font-mono-code font-bold text-emerald-700">SKEMA CLOUD SAAS</p>
            <p className="text-slate-600 mt-1">Hosting terkelola, SSL otomatis, dan pembaruan fitur berkala tanpa server fisik.</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="font-mono-code font-bold text-amber-700">SKEMA ON-PREMISE</p>
            <p className="text-slate-600 mt-1">Instalasi di server lokal instansi/outlet dengan lisensi permanen &amp; akses penuh.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          {product.demo_url && (
            <a
              href={product.demo_url}
              target="_blank"
              rel="noreferrer"
              className="retro-btn inline-flex items-center gap-1.5 rounded-lg bg-[#f6f3eb] px-4 py-2 text-xs font-bold text-[#161d1a]"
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
            className="retro-btn inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1412]/75 backdrop-blur-xs p-4">
      <div className="animate-fade-up w-full max-w-lg rounded-2xl border-2 border-[#1c2420] bg-[#fffdf9] p-6 sm:p-8 shadow-[8px_8px_0px_#1c2420] space-y-5">
        <div className="flex items-start justify-between border-b-2 border-[#1c2420] pb-3">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase text-emerald-700">// QUOTATION_REQUEST</span>
            <h3 className="font-display text-xl font-bold text-[#161d1a] mt-0.5">{product.name}</h3>
          </div>
          <button onClick={onClose} className="rounded-lg border border-[#1c2420] p-1.5 hover:bg-amber-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        {quoteTicket ? (
          <div className="rounded-xl bg-emerald-50 border-2 border-[#1c2420] p-5 text-center space-y-2.5">
            <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
            <div className="inline-block rounded bg-[#0f1412] px-3 py-1 font-mono-code text-xs font-bold text-amber-300">
              TIKET: {quoteTicket}
            </div>
            <p className="font-display font-bold text-[#161d1a]">Permintaan Penawaran Tersimpan</p>
            <p className="text-xs text-slate-700 leading-relaxed">
              Tim ZEROCODE telah menerima tiket <strong>{quoteTicket}</strong> untuk <strong>{product.name}</strong> ({planType}) atas nama <strong>{orgName}</strong> dan akan segera menghubungi <strong>{picContact}</strong>.
            </p>
            <button onClick={onClose} className="retro-btn mt-2 rounded-lg bg-[#0f1412] px-5 py-2 font-mono-code text-xs font-bold text-white">
              TUTUP
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block font-mono-code text-xs font-bold text-[#161d1a] mb-1">NAMA INSTANSI / SEKOLAH / USAHA</label>
              <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Contoh: SMK PGRI Pasir Sakti / Kopi Senja" className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2 text-sm" />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-code text-xs font-bold text-[#161d1a] mb-1">NAMA PIC</label>
                <input required value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Penanggung jawab" className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="block font-mono-code text-xs font-bold text-[#161d1a] mb-1">WHATSAPP / EMAIL</label>
                <input required value={picContact} onChange={(e) => setPicContact(e.target.value)} placeholder="0812... / email@..." className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block font-mono-code text-xs font-bold text-[#161d1a] mb-1">SKEMA LISENSI</label>
              <select value={planType} onChange={(e) => setPlanType(e.target.value)} className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2 text-sm">
                <option value="Cloud SaaS Tahunan">Cloud SaaS Tahunan (Terima Beres + Server)</option>
                <option value="Jual Putus On-Premise">Jual Putus On-Premise (Instalasi Server Lokal)</option>
                <option value="Uji Coba / Demo Sandbox">Uji Coba / Demo Sandbox</option>
              </select>
            </div>
            <div>
              <label className="block font-mono-code text-xs font-bold text-[#161d1a] mb-1">CATATAN KEBUTUHAN (OPSIONAL)</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Jumlah siswa / cabang kasir / target implementasi" className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2 text-sm" />
            </div>
            <button disabled={submitting} type="submit" className="retro-btn w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f1412] py-2.5 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-50">
              <Send className="h-4 w-4 text-amber-300" /> {submitting ? "Mengirim..." : "Kirim Permintaan Penawaran"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
