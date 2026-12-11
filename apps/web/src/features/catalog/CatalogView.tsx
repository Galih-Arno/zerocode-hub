import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Layers, CheckCircle2, Shield, ShoppingBag, Play, Wrench, LogOut } from "lucide-react";
import { HeroSection } from "./HeroSection";
import { Reveal } from "./Reveal";
import { CompanyShowcaseSections } from "./CompanyShowcaseSections";
import { ProductSpecModal } from "./ProductModals";
import { DirectCheckoutModal, type ProductPlan } from "./DirectCheckoutModal";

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
  onOpenCustomerPortal,
}: {
  products: Product[];
  onOpenStudioInvoice?: (productName: string) => void;
  onOpenCustomerPortal: (email: string, orderNumber: string) => void;
}) {
  const [filter, setFilter] = useState<string>("ALL");
  const [detail, setDetail] = useState<Product | null>(null);
  const [demoProduct, setDemoProduct] = useState<Product | null>(null);
  const [plans, setPlans] = useState<ProductPlan[]>([]);
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  const catalogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    fetch("/api/v1/plans")
      .then((r) => r.json())
      .then((j) => { if (j.success) setPlans(j.data); })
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
      <HeroSection
        productCount={products.length}
        onExploreCatalog={scrollToCatalog}
        onScrollToSection={scrollToSection}
      />

      <section
        id="katalog-produk"
        ref={catalogRef}
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8 scroll-mt-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <span className="font-mono-code text-xs font-semibold uppercase tracking-widest text-indigo-600">
              // KATALOG &amp; SKEMA LISENSI
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-slate-950 mt-1">
              Portofolio Produk Komersial ZEROCODE
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-full px-4 py-1.5 font-mono-code text-xs font-bold tracking-wide transition-all border cursor-pointer ${
                  filter === cat
                    ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {cat === "ALL" ? "SEMUA PRODUK" : cat}
              </button>
            ))}
          </div>
        </div>

        <div key={filter} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p, idx) => {
            const accent = ACCENTS[idx % ACCENTS.length];
            const prodPlans = plans.filter((pl) => pl.product_slug === p.slug);
            const lowestPlan = prodPlans.reduce<ProductPlan | null>(
              (min, cur) => (!min || cur.price_idr < min.price_idr ? cur : min),
              null
            );
            return (
              <article
                key={p.id}
                style={{ animationDelay: `${idx * 140}ms` }}
                className="zc-pop-in zc-card-lift ag-card group flex flex-col justify-between rounded-3xl p-6 overflow-hidden bg-white hover:shadow-xl hover:shadow-slate-200/70"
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

                  {lowestPlan && (
                    <div className="mt-3 rounded-2xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
                      <span className="block font-mono-code text-[10px] uppercase text-slate-400">
                        Mulai Dari • {prodPlans.length} Opsi Lisensi
                      </span>
                      <span className="font-display text-lg font-extrabold text-slate-950">
                        Rp {Math.round(lowestPlan.price_idr).toLocaleString("id-ID")}
                        <span className="text-xs font-normal text-slate-500">/bln</span>
                      </span>
                    </div>
                  )}

                  <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">{p.description}</p>

                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 font-mono-code text-[11px] text-slate-500">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Bulanan / Tahunan / Jual Putus
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Shield className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Serial Aktivasi &amp; Dukungan SLA
                    </li>
                  </ul>
                </div>

                <div className="mt-6 space-y-2">
                  <button
                    onClick={() => setCheckoutProduct(p)}
                    className="ag-btn w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Beli Lisensi Sekarang
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setDetail(p)}
                      className="ag-btn rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono-code text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-white hover:text-indigo-600 cursor-pointer"
                    >
                      SPEC
                    </button>
                    <button
                      onClick={() => handleOpenDemo(p)}
                      className="ag-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition-colors cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" /> Live Demo
                      {p.demo_url && <ArrowUpRight className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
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
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-7 text-center shadow-2xl space-y-4">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <Wrench className="h-6 w-6" />
            </div>
            <span className="inline-block font-mono-code text-[11px] font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
              SANDBOX ENVIRONMENT // MAINTENANCE
            </span>
            <h3 className="font-display text-xl font-extrabold text-slate-950">
              Live Demo {demoProduct.name} Sedang Pengembangan
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Server uji coba interaktif untuk <span className="font-semibold text-slate-900">{demoProduct.name}</span> sedang dalam pembaruan modul versi terbaru oleh tim ZEROCODE. Silakan kembali beberapa saat lagi.
            </p>
            <button
              onClick={() => setDemoProduct(null)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 hover:bg-rose-600 text-white font-semibold py-3 text-sm transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" /> Keluar dari Live Demo
            </button>
          </div>
        </div>
      )}

      <DirectCheckoutModal
        product={checkoutProduct}
        plans={checkoutProduct ? plans.filter((pl) => pl.product_slug === checkoutProduct.slug) : []}
        onClose={() => setCheckoutProduct(null)}
        onOpenPortal={(email, orderNumber) => onOpenCustomerPortal(email, orderNumber)}
      />
    </div>
  );
}
