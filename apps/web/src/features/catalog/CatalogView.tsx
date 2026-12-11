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
    <div className="w-full space-y-16 pb-20">
      <HeroSection productCount={products.length} onExploreCatalog={scrollToCatalog} />

      <section ref={catalogRef} className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1c2420]/15 pb-5">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-emerald-700">
              // INDEX KATALOG PERANGKAT LUNAK
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161d1a] mt-1">
              Portofolio Solusi Komersial ZEROCODE
            </h2>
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
                {cat === "ALL" ? "SEMUA MODUL" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p, idx) => (
            <article
              key={p.id}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="animate-fade-up retro-card group flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-slate-300">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#0f1412] px-2.5 py-0.5 font-mono-code text-[10px] font-bold tracking-wider text-emerald-300">
                    <Layers className="h-3 w-3 text-amber-400" /> {p.category}
                  </span>
                  <span className="font-mono-code text-[11px] font-bold text-slate-400">#{String(idx + 1).padStart(2, "0")}</span>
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

      <EcosystemHighlights onScrollToCatalog={scrollToCatalog} />

      <ProductSpecModal product={detail} onClose={() => setDetail(null)} onRequestQuote={handleRequestQuote} />
      <QuotationRequestModal product={quoteProduct} onClose={() => setQuoteProduct(null)} />
    </div>
  );
}
