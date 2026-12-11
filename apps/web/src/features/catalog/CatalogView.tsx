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
  { badge: "text-indigo-700 border-indigo-200 bg-indigo-50", sub: "text-indigo-600", bar: "from-indigo-500 to-blue-500" },
  { badge: "text-cyan-700 border-cyan-200 bg-cyan-50", sub: "text-cyan-700", bar: "from-cyan-500 to-emerald-500" },
  { badge: "text-emerald-700 border-emerald-200 bg-emerald-50", sub: "text-emerald-700", bar: "from-emerald-500 to-teal-500" },
  { badge: "text-amber-700 border-amber-200 bg-amber-50", sub: "text-amber-700", bar: "from-amber-400 to-orange-500" },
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
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <span className="font-mono-code text-xs font-semibold uppercase tracking-widest text-indigo-600">
              // INDEX KATALOG PERANGKAT LUNAK
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
              Portofolio Solusi Komersial ZEROCODE
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-full px-4 py-1.5 font-mono-code text-xs font-bold tracking-wide transition-all border ${
                  filter === cat
                    ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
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
                className="animate-fade-up ag-card group flex flex-col justify-between rounded-3xl p-6 overflow-hidden"
              >
                <div>
                  <div className={`h-1 w-full rounded-full bg-gradient-to-r ${accent.bar} mb-4 opacity-85 group-hover:opacity-100 transition-opacity`} />
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-code text-[10px] font-bold tracking-wider ${accent.badge}`}>
                      <Layers className="h-3 w-3" /> {p.category}
                    </span>
                    <span className="font-mono-code text-[11px] font-semibold text-slate-400">#{String(idx + 1).padStart(2, "0")}</span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-extrabold text-slate-950 group-hover:text-indigo-600 transition-colors">
                    {p.name}
                  </h3>
                  <p className={`mt-1 text-xs font-semibold ${accent.sub}`}>{p.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">{p.description}</p>

                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 font-mono-code text-[11px] text-slate-500">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Serial Aktivasi Resmi
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Shield className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Update &amp; Dukungan SLA
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex items-center gap-2">
                  <button
                    onClick={() => setDetail(p)}
                    className="ag-btn rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono-code text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-white hover:text-indigo-600"
                  >
                    SPEC
                  </button>
                  <button
                    onClick={() => handleRequestQuote(p)}
                    className="ag-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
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
