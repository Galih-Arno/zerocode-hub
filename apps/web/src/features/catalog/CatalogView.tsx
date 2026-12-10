import { useState } from "react";
import { ArrowUpRight, Layers, CheckCircle2, Terminal, X, ExternalLink, Shield, Send, Cpu } from "lucide-react";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  demo_url?: string | null;
}

export function CatalogView({
  products,
  onOpenStudioInvoice,
}: {
  products: Product[];
  onOpenStudioInvoice: (productName: string) => void;
}) {
  const [filter, setFilter] = useState<string>("ALL");
  const [detail, setDetail] = useState<Product | null>(null);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  const [orgName, setOrgName] = useState("");
  const [picName, setPicName] = useState("");
  const [picContact, setPicContact] = useState("");
  const [planType, setPlanType] = useState("Cloud SaaS Tahunan");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [quoteTicket, setQuoteTicket] = useState<string | null>(null);

  const categories = ["ALL", ...Array.from(new Set(products.map((p) => p.category)))];
  const visible = filter === "ALL" ? products : products.filter((p) => p.category === filter);

  const handleRequestQuote = (prod: Product) => {
    const isAdminLoggedIn = Boolean(localStorage.getItem("zc_admin_token"));
    if (isAdminLoggedIn) {
      onOpenStudioInvoice(prod.name);
      return;
    }
    setQuoteProduct(prod);
    setQuoteTicket(null);
    setNotes("");
  };

  const handleSubmitQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteProduct) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          org_name: orgName,
          pic_name: picName,
          pic_contact: picContact,
          product_slug: quoteProduct.slug,
          product_name: quoteProduct.name,
          plan_type: planType,
          notes,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setQuoteTicket(json.data.quote_number);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-12 pb-16">
      <section className="relative w-full overflow-hidden bg-[#0f1412] crt-grid text-[#f6f3eb] py-14 sm:py-20 px-4 sm:px-8 lg:px-12 border-b-2 border-[#1c2420]">
        <div className="relative w-full max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-center animate-fade-up">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-md border border-emerald-400/50 bg-emerald-950/70 px-3 py-1 font-mono-code text-xs font-bold tracking-wider text-emerald-300 uppercase">
              <Terminal className="h-3.5 w-3.5 text-amber-400" /> ZEROCODE // ENTERPRISE &amp; EDTECH SUITE
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-[#fffdf9]">
              Perangkat Lunak{" "}
              <span className="underline decoration-amber-400 decoration-4 underline-offset-4 text-emerald-300">
                Presisi Klasik
              </span>{" "}
              dengan Performa Modern.
            </h1>
            <p className="max-w-2xl text-slate-300 text-base sm:text-lg leading-relaxed">
              Dari mesin kasir berkecepatan tinggi hingga platform akademik &amp; E-Raport multi-sekolah. Dirancang tangguh untuk operasional offline-first maupun Cloud SaaS terkelola.
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3.5">
            {[
              { code: "01", label: "PRODUK AKTIF", val: `${products.length || 4} Solusi` },
              { code: "02", label: "ARSITEKTUR", val: "Offline & Cloud" },
              { code: "03", label: "LISENSI", val: "Perpetual / SaaS" },
              { code: "04", label: "ENGINE", val: "Rust + React" },
            ].map((s) => (
              <div
                key={s.code}
                className="rounded-xl border border-emerald-500/30 bg-[#151d1a]/90 p-4 shadow-[3px_3px_0px_rgba(16,185,129,0.25)] hover:border-amber-400/60 transition-colors"
              >
                <div className="flex items-center justify-between font-mono-code text-[10px] text-emerald-400">
                  <span>{s.label}</span>
                  <span className="text-amber-400">[{s.code}]</span>
                </div>
                <p className="mt-1.5 font-display text-base sm:text-lg font-bold text-[#fffdf9]">{s.val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full px-4 sm:px-8 lg:px-12 space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1c2420]/15 pb-4">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-emerald-700">
              // INDEX KATALOG PERANGKAT LUNAK
            </span>
            <h2 className="font-display text-2xl font-bold text-[#161d1a] mt-0.5">Portofolio Solusi Komersial</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-lg px-3.5 py-1.5 font-mono-code text-xs font-bold tracking-wide transition-all border ${
                  filter === cat
                    ? "bg-[#0f1412] text-emerald-300 border-[#1c2420] shadow-[2px_2px_0px_#059669]"
                    : "bg-[#fffdf9] text-[#161d1a] border-[#1c2420] hover:bg-amber-100"
                }`}
              >
                {cat === "ALL" ? "ALL_MODULES" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, idx) => (
            <article
              key={p.id}
              style={{ animationDelay: `${idx * 65}ms` }}
              className="animate-fade-up retro-card group flex flex-col justify-between rounded-xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-slate-300">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#0f1412] px-2.5 py-0.5 font-mono-code text-[10px] font-bold tracking-wider text-emerald-300">
                    <Layers className="h-3 w-3 text-amber-400" /> {p.category}
                  </span>
                  <span className="font-mono-code text-[11px] font-bold text-slate-500">#{String(idx + 1).padStart(2, "0")}</span>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-[#161d1a] group-hover:text-emerald-700 transition-colors">
                  {p.name}
                </h3>
                <p className="mt-1 text-xs font-bold text-emerald-700">{p.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 line-clamp-3">{p.description}</p>

                <ul className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 font-mono-code text-[11px] text-slate-600">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Serial Aktivasi Resmi
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Update &amp; Dukungan SLA
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex items-center gap-2.5">
                <button
                  onClick={() => setDetail(p)}
                  className="retro-btn rounded-lg bg-[#f6f3eb] px-3.5 py-2 font-mono-code text-xs font-bold text-[#161d1a] hover:bg-amber-200"
                >
                  SPEC
                </button>
                <button
                  onClick={() => handleRequestQuote(p)}
                  className="retro-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0f1412] px-4 py-2 text-xs font-bold text-[#fffdf9] hover:bg-emerald-600"
                >
                  Ajukan Penawaran <ArrowUpRight className="h-4 w-4 text-amber-300" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1412]/70 backdrop-blur-xs p-4">
          <div className="animate-fade-up w-full max-w-xl rounded-xl border-2 border-[#1c2420] bg-[#fffdf9] p-6 sm:p-8 shadow-[8px_8px_0px_#1c2420] space-y-5">
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#1c2420] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase text-emerald-700">
                  <Cpu className="h-3.5 w-3.5" /> MODULE_SPEC // {detail.slug}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#161d1a] mt-1">{detail.name}</h3>
                <p className="text-sm font-semibold text-slate-600">{detail.tagline}</p>
              </div>
              <button onClick={() => setDetail(null)} className="rounded-lg border border-[#1c2420] p-1.5 hover:bg-amber-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-slate-800 bg-[#f6f3eb] p-4 rounded-lg border border-[#1c2420]">
              {detail.description}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              {detail.demo_url && (
                <a
                  href={detail.demo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="retro-btn inline-flex items-center gap-1.5 rounded-lg bg-[#f6f3eb] px-4 py-2 text-xs font-bold text-[#161d1a]"
                >
                  Live Demo <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                onClick={() => {
                  const target = detail;
                  setDetail(null);
                  handleRequestQuote(target);
                }}
                className="retro-btn inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white"
              >
                Ajukan Penawaran <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {quoteProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1412]/70 backdrop-blur-xs p-4">
          <div className="animate-fade-up w-full max-w-lg rounded-xl border-2 border-[#1c2420] bg-[#fffdf9] p-6 sm:p-8 shadow-[8px_8px_0px_#1c2420] space-y-5">
            <div className="flex items-start justify-between border-b-2 border-[#1c2420] pb-3">
              <div>
                <span className="font-mono-code text-xs font-bold uppercase text-emerald-700">// QUOTATION_REQUEST</span>
                <h3 className="font-display text-xl font-bold text-[#161d1a] mt-0.5">{quoteProduct.name}</h3>
              </div>
              <button onClick={() => setQuoteProduct(null)} className="rounded-lg border border-[#1c2420] p-1.5 hover:bg-amber-200">
                <X className="h-4 w-4" />
              </button>
            </div>

            {quoteTicket ? (
              <div className="rounded-lg bg-emerald-50 border-2 border-[#1c2420] p-5 text-center space-y-2.5">
                <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
                <div className="inline-block rounded bg-[#0f1412] px-3 py-1 font-mono-code text-xs font-bold text-amber-300">
                  TIKET: {quoteTicket}
                </div>
                <p className="font-display font-bold text-[#161d1a]">Permintaan Penawaran Tersimpan</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Tim ZEROCODE telah menerima tiket <strong>{quoteTicket}</strong> untuk <strong>{quoteProduct.name}</strong> ({planType}) atas nama <strong>{orgName}</strong> dan akan segera menghubungi <strong>{picContact}</strong>.
                </p>
                <button onClick={() => setQuoteProduct(null)} className="retro-btn mt-2 rounded-lg bg-[#0f1412] px-5 py-2 font-mono-code text-xs font-bold text-white">
                  TUTUP
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitQuotation} className="space-y-3.5">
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
      )}
    </div>
  );
}
