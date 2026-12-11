import { useRef, useState } from "react";
import { ArrowUpRight, Layers, CheckCircle2, Shield } from "lucide-react";
import { HeroSection } from "./HeroSection";
import { EcosystemHighlights } from "./EcosystemHighlights";
import { ProductSpecModal, QuotationRequestModal } from "./ProductModals";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  demo_url?: string | null;
}

const ACCENTS = [
  { badge: "text-violet-300 border-violet-500/40 bg-violet-950/60", sub: "text-violet-300", bar: "from-violet-500 to-indigo-500" },
  { badge: "text-cyan-300 border-cyan-500/40 bg-cyan-950/60", sub: "text-cyan-300", bar: "from-cyan-500 to-emerald-500" },
  { badge: "text-emerald-300 border-emerald-500/40 bg-emerald-950/60", sub: "text-emerald-300", bar: "from-emerald-500 to-teal-400" },
  { badge: "text-amber-300 border-amber-500/40 bg-amber-950/60", sub: "text-amber-300", bar: "from-amber-400 to-orange-500" },
];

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
  const catalogRef = useRef<HTMLElement | null>(null);

  const categories = ["ALL", ...Array.from(new Set(products.map((p) => p.category)))];
  const visible = filter === "ALL" ? products : products.filter((p) => p.category === filter);

  const scrollToCatalog = () => catalogRef.current?.scrollIntoView({ behavior: "smooth" });

  const handleRequestQuote = (prod: Product) => {
    if (localStorage.getItem("zc_admin_token")) {
      onOpenStudioInvoice(prod.name);
      return;
    }
    setQuoteProduct(prod);
  };

  return (
    <div className="w-full space-y-20 pb-24">
      <HeroSection productCount={products.length} onExploreCatalog={scrollToCatalog} />

      <section ref={catalogRef} className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-violet-400">
              // INDEX KATALOG PERANGKAT LUNAK
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Portofolio Solusi Komersial ZEROCODE
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-xl px-3.5 py-1.5 font-mono-code text-xs font-bold tracking-wide transition-all border ${
                  filter === cat
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-violet-400 shadow-[0_0_20px_rgba(139,92,246,0.4)]"
                    : "bg-[#0e1320] text-slate-300 border-slate-800 hover:border-violet-400/50 hover:text-white"
                }`}
              >
                {cat === "ALL" ? "SEMUA MODUL" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p, idx) => {
            const accent = ACCENTS[idx % ACCENTS.length];
            return (
              <article
                key={p.id}
                style={{ animationDelay: `${idx * 80}ms` }}
                className="animate-fade-up obsidian-card group flex flex-col justify-between rounded-2xl p-6 overflow-hidden"
              >
                <div>
                  <div className={`h-1 w-full rounded-full bg-gradient-to-r ${accent.bar} mb-4 opacity-80 group-hover:opacity-100 transition-opacity`} />
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/90">
                    <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-mono-code text-[10px] font-bold tracking-wider ${accent.badge}`}>
                      <Layers className="h-3 w-3" /> {p.category}
                    </span>
                    <span className="font-mono-code text-[11px] font-bold text-slate-500">#{String(idx + 1).padStart(2, "0")}</span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold text-white group-hover:text-violet-300 transition-colors">
                    {p.name}
                  </h3>
                  <p className={`mt-1 text-xs font-bold ${accent.sub}`}>{p.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 line-clamp-3">{p.description}</p>

                  <ul className="mt-4 space-y-1.5 border-t border-slate-800/80 pt-3 font-mono-code text-[11px] text-slate-400">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> Serial Aktivasi Resmi
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Shield className="h-3.5 w-3.5 text-violet-400 shrink-0" /> Update &amp; Dukungan SLA
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex items-center gap-2.5">
                  <button
                    onClick={() => setDetail(p)}
                    className="cyber-btn rounded-xl bg-slate-900 px-3.5 py-2 font-mono-code text-xs font-bold text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
                  >
                    SPEC
                  </button>
                  <button
                    onClick={() => handleRequestQuote(p)}
                    className="cyber-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white hover:from-emerald-500 hover:to-teal-500"
                  >
                    Ajukan Penawaran <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <EcosystemHighlights onScrollToCatalog={scrollToCatalog} />

      <ProductSpecModal product={detail} onClose={() => setDetail(null)} onRequestQuote={handleRequestQuote} />
      <QuotationRequestModal product={quoteProduct} onClose={() => setQuoteProduct(null)} />
    </div>
  );
}
