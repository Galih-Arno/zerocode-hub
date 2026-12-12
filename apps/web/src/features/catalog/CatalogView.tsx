import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Layers, CheckCircle2, Shield, ShoppingBag, Play, Wrench, LogOut, Sparkles } from "lucide-react";
import { HeroSection } from "./HeroSection";
import { Reveal, InteractiveTiltCard } from "./Reveal";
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

const CARD_THEMES = [
  {
    topBg: "bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600",
    pill: "bg-lime-300 text-slate-950 border-slate-950",
    sub: "text-indigo-700",
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
  },
  {
    topBg: "bg-gradient-to-br from-cyan-500 via-sky-600 to-blue-700",
    pill: "bg-amber-300 text-slate-950 border-slate-950",
    sub: "text-cyan-700",
    btn: "bg-cyan-400 hover:bg-cyan-500 text-slate-950",
  },
  {
    topBg: "bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700",
    pill: "bg-pink-300 text-slate-950 border-slate-950",
    sub: "text-emerald-700",
    btn: "bg-emerald-400 hover:bg-emerald-500 text-slate-950",
  },
  {
    topBg: "bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600",
    pill: "bg-cyan-300 text-slate-950 border-slate-950",
    sub: "text-orange-700",
    btn: "bg-amber-300 hover:bg-amber-400 text-slate-950",
  },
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
      <HeroSection
        productCount={products.length}
        onExploreCatalog={scrollToCatalog}
        onScrollToSection={scrollToSection}
      />

      <section
        id="katalog-produk"
        ref={catalogRef}
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-9 scroll-mt-24"
      >
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-slate-950 pb-6">
            <div>
              <span className="zc-float-bob inline-flex items-center gap-1.5 rounded-full bg-indigo-600 text-white px-3.5 py-1 font-mono-code text-[11px] font-bold uppercase tracking-widest shadow-[3px_3px_0px_#090d16]">
                <Sparkles className="h-3 w-3 text-lime-300" /> PILIH SENJATA DIGITAL ANDA
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950 mt-2">
                Lineup Produk Komersial ZEROCODE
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
                    filter === cat
                      ? "bg-lime-300 text-slate-950 shadow-[3px_3px_0px_#090d16]"
                      : "bg-white text-slate-800 hover:bg-indigo-50"
                  }`}
                >
                  {cat === "ALL" ? "SEMUA PRODUK" : cat}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div key={filter} className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const prodPlans = plans.filter((pl) => pl.product_slug === p.slug);
            const lowestPlan = prodPlans.reduce<ProductPlan | null>(
              (min, cur) => (!min || cur.price_idr < min.price_idr ? cur : min),
              null
            );
            return (
              <Reveal key={p.id} delayMs={idx * 110}>
                <InteractiveTiltCard className="zc-neo-card group h-full flex flex-col justify-between rounded-3xl bg-white overflow-hidden">
                  <div>
                    <div className={`${theme.topBg} p-5 text-white relative overflow-hidden`}>
                      <span className="pointer-events-none absolute -right-2 -bottom-4 font-display text-7xl font-black text-white/15 select-none transition-transform duration-500 group-hover:scale-125 group-hover:-rotate-6">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-code text-[10px] font-black tracking-wider ${theme.pill}`}>
                          <Layers className="h-3 w-3" /> {p.category}
                        </span>
                        <span className="font-mono-code text-xs font-black text-white/90">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="relative z-10 mt-4 font-display text-2xl font-black tracking-tight text-white">
                        {p.name}
                      </h3>
                    </div>

                    <div className="p-5">
                      <p className={`text-xs font-bold leading-snug ${theme.sub}`}>{p.tagline}</p>

                      {p.slug === "kasirin" && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {["KASIRIN Cafe", "KASIRIN Karaoke", "KASIRIN UMKM", "+ Custom Usaha"].map((preset) => (
                            <span
                              key={preset}
                              className="rounded-lg border border-slate-950 bg-lime-200 px-2 py-0.5 font-mono-code text-[10px] font-black text-slate-950"
                            >
                              {preset}
                            </span>
                          ))}
                        </div>
                      )}

                      {lowestPlan && (
                        <div className="mt-3 rounded-2xl bg-slate-950 text-white px-3.5 py-2.5">
                          <span className="block font-mono-code text-[10px] uppercase text-lime-300">
                            Mulai Dari • {prodPlans.length} Opsi Lisensi
                          </span>
                          <span className="font-display text-lg font-black">
                            Rp {Math.round(lowestPlan.price_idr).toLocaleString("id-ID")}
                          </span>
                        </div>
                      )}

                      <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {p.description}
                      </p>

                      <ul className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 font-mono-code text-[11px] font-semibold text-slate-700">
                        <li className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Bulanan / Tahunan / Jual Putus
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Shield className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Serial Aktivasi &amp; Support Studio
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="px-5 pb-5 space-y-2.5">
                    <button
                      onClick={() => setCheckoutProduct(p)}
                      className={`zc-neo-btn zc-shimmer-btn w-full inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-wide cursor-pointer ${theme.btn}`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Beli Lisensi Sekarang
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setDetail(p)}
                        className="zc-neo-btn rounded-xl bg-amber-200 hover:bg-amber-300 px-3.5 py-2 font-mono-code text-xs font-black text-slate-950 cursor-pointer"
                      >
                        SPEC
                      </button>
                      <button
                        onClick={() => handleOpenDemo(p)}
                        className="zc-neo-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 hover:bg-fuchsia-600 px-4 py-2 text-xs font-black text-white cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" /> Live Demo
                        {p.demo_url && <ArrowUpRight className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                </InteractiveTiltCard>
              </Reveal>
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
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="zc-neo-card bg-white rounded-3xl w-full max-w-md p-7 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-300 border-2 border-slate-950 text-slate-950 flex items-center justify-center">
              <Wrench className="h-6 w-6" />
            </div>
            <span className="inline-block font-mono-code text-[11px] font-black uppercase tracking-widest text-slate-950 bg-lime-300 border border-slate-950 px-3 py-1 rounded-full">
              SANDBOX ENVIRONMENT // MAINTENANCE
            </span>
            <h3 className="font-display text-xl font-black text-slate-950">
              Live Demo {demoProduct.name} Sedang Upgrade
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Server uji coba interaktif <span className="font-bold text-slate-950">{demoProduct.name}</span> sedang diperbarui oleh tim ZEROCODE di Basecamp Pasir Sakti. Silakan coba kembali beberapa saat lagi!
            </p>
            <button
              onClick={() => setDemoProduct(null)}
              className="zc-neo-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 hover:bg-rose-600 text-white font-bold py-3 text-sm cursor-pointer"
            >
              <LogOut className="h-4 w-4" /> Kembali ke Katalog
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
