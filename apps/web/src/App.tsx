import { useEffect, useState } from "react";
import { ArrowRight, KeyRound, LogIn, UserPlus } from "lucide-react";
import { CatalogView, type Product } from "./features/catalog/CatalogView";
import { ProductDetailPage } from "./features/catalog/ProductDetailPage";
import { OrderPaymentPage } from "./features/portal/OrderPaymentPage";
import { CustomerPortalView } from "./features/portal/CustomerPortalView";
import { PublicVerifyView } from "./features/catalog/PublicVerifyView";
import { CustomerAuthGateway } from "./features/portal/CustomerAuthGateway";
import { FALLBACK_PRODUCTS } from "./lib/fallbackProducts";
import { getCustomerSession, saveCheckoutIntent } from "./lib/customerSession";

const BASE_PREFIX = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

function stripBase(pathname: string): string {
  if (BASE_PREFIX && pathname.startsWith(BASE_PREFIX)) {
    const stripped = pathname.slice(BASE_PREFIX.length);
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
  }
  return pathname || "/";
}

function withBase(route: string): string {
  const clean = route.startsWith("/") ? route : `/${route}`;
  return `${BASE_PREFIX}${clean}` || "/";
}

export function App() {
  const [loc, setLoc] = useState<{ pathname: string; search: string }>(() => ({
    pathname: stripBase(window.location.pathname),
    search: window.location.search,
  }));
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [scrollPct, setScrollPct] = useState(0);

  const navigate = (to: string) => {
    window.history.pushState({}, "", withBase(to));
    setLoc({ pathname: stripBase(window.location.pathname), search: window.location.search });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const onPop = () => setLoc({ pathname: stripBase(window.location.pathname), search: window.location.search });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/v1/products")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("API unavailable"))))
      .then((j) => {
        if (j?.success && Array.isArray(j.data) && j.data.length > 0) setProducts(j.data);
      })
      .catch((err) => console.warn("[App] fetch fallback:", err));
  }, []);

  const isAuthPage = loc.pathname === "/masuk" || loc.pathname === "/daftar";
  const isPortal = loc.pathname.startsWith("/portal");

  if (isAuthPage) {
    const params = new URLSearchParams(loc.search);
    const prodSlug = params.get("product") || "";
    const planCode = params.get("plan") || "";
    const prodName = products.find((p) => p.slug === prodSlug)?.name;
    return (
      <CustomerAuthGateway
        initialMode={loc.pathname === "/daftar" ? "register" : "login"}
        productName={prodName}
        onSwitchMode={(m) => navigate(`/${m === "register" ? "daftar" : "masuk"}${loc.search}`)}
        onAuthenticated={() => {
          const ret = params.get("redirect");
          if (ret && ret.startsWith("/") && !ret.startsWith("//") && !ret.includes("://")) { navigate(ret); return; }
          if (prodSlug) saveCheckoutIntent({ product_slug: prodSlug, plan_code: planCode });
          navigate("/portal");
        }}
        onBackStore={() => navigate("/")}
      />
    );
  }

  if (isPortal) {
    return (
      <CustomerPortalView
        products={products}
        onBackStore={() => navigate("/")}
        onRequireLogin={() => navigate("/masuk")}
      />
    );
  }

  const activeSession = getCustomerSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <header className="no-print sticky top-0 z-30 border-b-2 border-slate-950 bg-white/95 backdrop-blur-md">
        <div
          aria-hidden="true"
          style={{ width: `${scrollPct}%` }}
          className="h-1 bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-lime-400 transition-[width] duration-150"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href={withBase("/")}
            onClick={(e) => { e.preventDefault(); navigate("/"); }}
            className="flex items-center gap-2.5 group"
          >
            <span aria-hidden="true" className="font-mono-code text-3xl font-black leading-none text-indigo-600 select-none transition-transform duration-300 group-hover:scale-110">
              ;
            </span>
            <div className="border-l border-slate-200 pl-2.5">
              <span className="font-display font-black tracking-tight text-lg text-slate-950 block leading-none">
                ZEROCODE
              </span>
              <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest text-slate-400 mt-1 block">
                SOFTWARE STUDIO
              </span>
            </div>
          </a>

          <nav className="flex items-center gap-2 sm:gap-3 text-xs font-bold">
            <a
              href={withBase("/#katalog-produk")}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("katalog-produk")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="hidden md:inline-block px-3 py-2 text-slate-600 hover:text-slate-950 transition-colors"
            >
              Katalog Produk
            </a>
            <a
              href={withBase("/#tentang-perusahaan")}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("tentang-perusahaan")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="hidden md:inline-block px-3 py-2 text-slate-600 hover:text-slate-950 transition-colors"
            >
              Tentang Studio
            </a>

            {activeSession ? (
              <button
                onClick={() => navigate("/portal")}
                className="zc-shimmer-btn inline-flex items-center gap-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 transition-colors cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span className="max-w-[140px] truncate">{activeSession.user.org_name}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/masuk")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 px-4 py-2 transition-colors cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5 text-indigo-600" /> Masuk
                </button>
                <button
                  onClick={() => navigate("/daftar")}
                  className="zc-shimmer-btn inline-flex items-center gap-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 transition-colors cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Daftar
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {loc.pathname.startsWith("/produk/") ? (
          <ProductDetailPage
            slug={decodeURIComponent(loc.pathname.slice("/produk/".length).split("/")[0] || "")}
            search={loc.search}
            products={products}
            onBack={() => navigate("/")}
            onNavigate={navigate}
            onRequireAuth={(mode, slug, plan, returnUrl) =>
              navigate(`/${mode === "register" ? "daftar" : "masuk"}?product=${encodeURIComponent(slug)}&plan=${encodeURIComponent(plan)}&redirect=${encodeURIComponent(returnUrl)}`)
            }
          />
        ) : loc.pathname.startsWith("/pesanan/") ? (
          <OrderPaymentPage
            orderNumber={decodeURIComponent(loc.pathname.slice("/pesanan/".length).split("/")[0] || "")}
            onOpenPortal={() => navigate("/portal")}
            onRequireLogin={() => navigate(`/masuk?redirect=${encodeURIComponent(loc.pathname)}`)}
          />
        ) : (
          <CatalogView
            products={products}
            onOpenProduct={(slug) => {
              if (getCustomerSession()) {
                saveCheckoutIntent({ product_slug: slug, plan_code: "" });
                navigate("/portal");
                return;
              }
              navigate(`/produk/${encodeURIComponent(slug)}`);
            }}
            onOpenCustomerPortal={() => navigate("/portal")}
            onRequireAuth={(mode, slug, plan) =>
              navigate(`/${mode === "register" ? "daftar" : "masuk"}?product=${encodeURIComponent(slug)}&plan=${encodeURIComponent(plan)}`)
            }
          />
        )}
      </main>
    </div>
  );
}

export default App;
