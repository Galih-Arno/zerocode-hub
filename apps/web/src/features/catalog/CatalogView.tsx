import { useEffect, useRef, useState } from "react";
import { Wrench, LogOut, Sparkles } from "lucide-react";
import { HeroSection } from "./HeroSection";
import { Reveal } from "./Reveal";
import { CompanyShowcaseSections } from "./CompanyShowcaseSections";
import { ProductSpecModal } from "./ProductModals";
import { DirectCheckoutModal, type ProductPlan } from "./DirectCheckoutModal";
import { ProductCatalogCard } from "./ProductCatalogCard";
import { FALLBACK_PLANS } from "../../lib/fallbackProducts";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  demo_url?: string | null;
}

interface Props {
  products: Product[];
  onOpenCustomerPortal?: (email?: string, orderNumber?: string) => void;
  onRequireAuth?: (mode: "login" | "register", productSlug: string, planCode: string) => void;
}

export function CatalogView({ products, onOpenCustomerPortal, onRequireAuth }: Props) {
  const [filter, setFilter] = useState<string>("ALL");
  const [detail, setDetail] = useState<Product | null>(null);
  const [demoProduct, setDemoProduct] = useState<Product | null>(null);
  const [plans, setPlans] = useState<ProductPlan[]>(FALLBACK_PLANS);
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  const catalogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    fetch("/api/v1/plans")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("API unavailable"))))
      .then((j) => {
        if (j?.success && Array.isArray(j.data)) setPlans(j.data);
      })
      .catch(() => {});
  }, []);

  const categories = ["ALL", ...Array.from(new Set(products.map((p) => p.category)))];
  const visible = filter === "ALL" ? products : products.filter((p) => p.category === filter);
  const scrollToCatalog = () => catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const handleOpenDemo = (prod: Product) => {
    if (prod.demo_url && prod.demo_url.trim()) {
      window.open(prod.demo_url, "_blank", "noopener,noreferrer");
      return;
    }
    setDemoProduct(prod);
  };

  return (
    <div className="w-full space-y-24">
      <HeroSection productCount={products.length} onExploreCatalog={scrollToCatalog} onScrollToSection={scrollToSection} />

      <section id="katalog-produk" ref={catalogRef} className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-9 scroll-mt-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-slate-950 pb-6">
            <div>
              <span className="zc-float-bob inline-flex items-center gap-1.5 rounded-full bg-indigo-600 text-white px-3.5 py-1 font-mono-code text-[11px] font-bold uppercase tracking-widest shadow-[3px_3px_0px_#090d16]">
                <Sparkles className="h-3 w-3 text-lime-300" /> KATALOG PRODUK RESMI
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950 mt-2">
                Produk &amp; Solusi Perangkat Lunak
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Klik <span className="font-bold text-slate-950">Beli Lisensi</span> untuk memilih skema Bulanan, Tahunan, atau Jual Putus secara instan.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`zc-shimmer-btn rounded-full px-4 py-2 font-mono-code text-xs font-extrabold tracking-wide transition-all border-2 border-slate-950 cursor-pointer ${
                    filter === cat ? "bg-lime-300 text-slate-950 shadow-[3px_3px_0px_#090d16]" : "bg-white text-slate-800 hover:bg-indigo-50"
                  }`}
                >
                  {cat === "ALL" ? "SEMUA PRODUK" : cat}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div key={filter} className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p, idx) => (
            <ProductCatalogCard
              key={p.id}
              product={p}
              index={idx}
              plans={plans.filter((pl) => pl.product_slug === p.slug)}
              onCheckout={setCheckoutProduct}
              onShowSpec={setDetail}
              onOpenDemo={handleOpenDemo}
            />
          ))}
        </div>
      </section>

      <CompanyShowcaseSections onExploreCatalog={scrollToCatalog} />

      <ProductSpecModal
        product={detail}
        onClose={() => setDetail(null)}
        onRequestQuote={(prod) => {
          setDetail(null);
          setCheckoutProduct(prod);
        }}
      />

      {demoProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="zc-neo-card bg-white rounded-3xl w-full max-w-md p-7 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-300 border-2 border-slate-950 text-slate-950 flex items-center justify-center">
              <Wrench className="h-6 w-6" />
            </div>
            <span className="inline-block font-mono-code text-[11px] font-black uppercase tracking-widest text-slate-950 bg-lime-300 border border-slate-950 px-3 py-1 rounded-full">
              SANDBOX ENVIRONMENT // MAINTENANCE
            </span>
            <h3 className="font-display text-xl font-black text-slate-950">Live Demo {demoProduct.name} Sedang Upgrade</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Server uji coba interaktif <span className="font-bold text-slate-950">{demoProduct.name}</span> sedang diperbarui oleh tim ZEROCODE di Basecamp Pasir Sakti. Silakan coba kembali beberapa saat lagi!
            </p>
            <button onClick={() => setDemoProduct(null)} className="zc-neo-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 hover:bg-rose-600 text-white font-bold py-3 text-sm cursor-pointer">
              <LogOut className="h-4 w-4" /> Kembali ke Katalog
            </button>
          </div>
        </div>
      )}

      <DirectCheckoutModal
        product={checkoutProduct}
        plans={checkoutProduct ? plans.filter((pl) => pl.product_slug === checkoutProduct.slug) : []}
        onClose={() => setCheckoutProduct(null)}
        onOpenPortal={(email, orderNumber) => onOpenCustomerPortal?.(email, orderNumber)}
        onRequireAuth={onRequireAuth}
      />
    </div>
  );
}
