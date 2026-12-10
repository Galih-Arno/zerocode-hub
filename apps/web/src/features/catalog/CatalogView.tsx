import { useState } from "react";
import { ArrowUpRight, Layers, CheckCircle2, Sparkles, X, ExternalLink, Shield, Send } from "lucide-react";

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
  const [quoteSent, setQuoteSent] = useState(false);

  const categories = ["ALL", ...Array.from(new Set(products.map((p) => p.category)))];
  const visible = filter === "ALL" ? products : products.filter((p) => p.category === filter);

  const handleRequestQuote = (prod: Product) => {
    const isAdminLoggedIn = Boolean(localStorage.getItem("zc_admin_token"));
    if (isAdminLoggedIn) {
      onOpenStudioInvoice(prod.name);
      return;
    }
    setQuoteProduct(prod);
    setQuoteSent(false);
  };

  return (
    <div className="w-full space-y-10 pb-16">
      <section className="relative w-full overflow-hidden bg-slate-950 text-white py-14 sm:py-20 px-4 sm:px-8 lg:px-12 border-b border-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl animate-glow" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl animate-glow" />

        <div className="relative w-full max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-center animate-fade-up">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-emerald-300 uppercase">
              <Sparkles className="h-3.5 w-3.5" /> ZEROCODE ENTERPRISE & EDUCATION SUITE
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.12] text-white">
              Infrastruktur Perangkat Lunak{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                Presisi Tinggi & Siap Pakai
              </span>
            </h1>
            <p className="max-w-2xl text-slate-300 text-base sm:text-lg leading-relaxed">
              Dari sistem kasir berkecepatan tinggi hingga platform akademik & E-Raport multi-sekolah. Tersedia dalam skema lisensi jual putus (On-Premise) maupun Cloud SaaS terkelola.
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            {[
              { label: "Produk Aktif", val: `${products.length || 4} Solusi` },
              { label: "Arsitektur", val: "Offline & Cloud" },
              { label: "Skema Lisensi", val: "Perpetual / SaaS" },
              { label: "Dukungan Teknis", val: "SLA Terjamin" },
            ].map((s, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-4 hover:border-emerald-400/40 transition-colors">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">{s.label}</p>
                <p className="mt-1 text-base sm:text-lg font-extrabold text-white">{s.val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full px-4 sm:px-8 lg:px-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Portofolio Produk Komersial</h2>
            <p className="text-sm text-slate-500">Pilih solusi perangkat lunak untuk melihat spesifikasi atau mengajukan penawaran resmi.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold tracking-wide transition-all ${
                  filter === cat
                    ? "bg-slate-950 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-slate-400"
                }`}
              >
                {cat === "ALL" ? "Semua Produk" : cat.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, idx) => (
            <article
              key={p.id}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="animate-fade-up group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 hover:-translate-y-1.5 hover:border-emerald-500/50 transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold tracking-wide text-slate-700 group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
                    <Layers className="h-3.5 w-3.5 text-emerald-600" /> {p.category}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-slate-400">{p.slug}</span>
                </div>

                <h3 className="mt-4 text-xl font-extrabold text-slate-950 group-hover:text-emerald-700 transition-colors">
                  {p.name}
                </h3>
                <p className="mt-1 text-xs font-semibold text-emerald-600">{p.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">{p.description}</p>

                <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Lisensi Resmi & Serial Aktivasi</li>
                  <li className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-emerald-500" /> Pembaruan Fitur & Dukungan Teknis</li>
                </ul>
              </div>

              <div className="mt-6 flex items-center gap-2">
                <button
                  onClick={() => setDetail(p)}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Detail
                </button>
                <button
                  onClick={() => handleRequestQuote(p)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
                >
                  Ajukan Penawaran <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Modal Detail Produk */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="animate-fade-up w-full max-w-xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">{detail.category}</span>
                <h3 className="text-2xl font-black text-slate-950 mt-1">{detail.name}</h3>
                <p className="text-sm font-medium text-slate-500">{detail.tagline}</p>
              </div>
              <button onClick={() => setDetail(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100">
              {detail.description}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              {detail.demo_url && (
                <a
                  href={detail.demo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Buka Live Demo <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                onClick={() => {
                  const target = detail;
                  setDetail(null);
                  handleRequestQuote(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Ajukan Penawaran Produk Ini <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Permintaan Penawaran Publik */}
      {quoteProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="animate-fade-up w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Permintaan Penawaran Resmi</span>
                <h3 className="text-xl font-black text-slate-950 mt-0.5">{quoteProduct.name}</h3>
              </div>
              <button onClick={() => setQuoteProduct(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            {quoteSent ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
                <p className="font-bold text-slate-900">Permintaan Penawaran Tercatat</p>
                <p className="text-xs text-slate-600">
                  Tim ZEROCODE akan mengirimkan proposal harga & akses demo <strong>{quoteProduct.name}</strong> ({planType}) untuk <strong>{orgName}</strong> ke kontak <strong>{picContact}</strong>.
                </p>
                <button onClick={() => setQuoteProduct(null)} className="mt-3 rounded-xl bg-slate-950 px-5 py-2 text-xs font-bold text-white">
                  Selesai
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setQuoteSent(true);
                }}
                className="space-y-3.5"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Sekolah / Usaha / Perusahaan</label>
                  <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Contoh: SMK PGRI Pasir Sakti / Kopi Senja" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nama PIC</label>
                    <input required value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Nama penanggung jawab" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp / Email</label>
                    <input required value={picContact} onChange={(e) => setPicContact(e.target.value)} placeholder="0812... / email@..." className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pilihan Skema Lisensi</label>
                  <select value={planType} onChange={(e) => setPlanType(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white">
                    <option value="Cloud SaaS Tahunan">Cloud SaaS Tahunan (Terima Beres + Server)</option>
                    <option value="Jual Putus On-Premise">Jual Putus On-Premise (Instalasi Server Lokal)</option>
                    <option value="Uji Coba / Demo Sandbox">Uji Coba / Demo Sandbox</option>
                  </select>
                </div>
                <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors">
                  <Send className="h-4 w-4" /> Kirim Permintaan Penawaran
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
