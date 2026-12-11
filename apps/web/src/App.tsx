import { useEffect, useState } from "react";
import { Terminal, Radio, KeyRound } from "lucide-react";
import { CatalogView, Product } from "./features/catalog/CatalogView";
import { AdminPanel } from "./features/admin/AdminPanel";
import { CustomerPortalView } from "./features/portal/CustomerPortalView";

export function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname);
  const [products, setProducts] = useState<Product[]>([]);
  const [portalPrefill, setPortalPrefill] = useState<{ email: string; code: string }>({ email: "", code: "" });

  const navigate = (to: string) => {
    window.history.pushState({}, "", to);
    setPath(window.location.pathname);
  };

  const fetchProducts = () => {
    fetch("/api/v1/products")
      .then((r) => r.json())
      .then((res) => { if (res.success) setProducts(res.data); })
      .catch(() => {});
  };

  useEffect(() => {
    fetchProducts();
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const isStudio = path === "/studio" || path.startsWith("/studio/");
  const isPortal = path === "/portal" || path.startsWith("/portal/");

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-indigo-600 selection:text-white">
      <header className="no-print sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-3 group text-left">
            <div className="h-9 w-9 rounded-2xl bg-slate-950 flex items-center justify-center text-white shadow-sm group-hover:bg-indigo-600 transition-colors">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <span className="font-display font-extrabold tracking-tight text-xl text-slate-950 block leading-none">
                ZEROCODE<span className="text-indigo-600">.</span>
              </span>
              <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {isStudio ? "SYS://CONTROL-PLANE" : "SOFTWARE STUDIO"}
              </span>
            </div>
          </button>

          {!isStudio && (
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => navigate("/portal")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  isPortal
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" /> Cek Pesanan &amp; Lisensi
              </button>
              <span className="hidden md:inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/90 px-3.5 py-1 font-mono-code text-[11px] font-semibold text-slate-600">
                <Radio className="h-3.5 w-3.5 text-emerald-500 animate-pulse" /> RELEASE 2026.4
              </span>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full">
        {isStudio ? (
          <AdminPanel products={products} onProductsUpdated={fetchProducts} />
        ) : isPortal ? (
          <CustomerPortalView
            initialEmail={portalPrefill.email}
            initialCode={portalPrefill.code}
            onBackStore={() => navigate("/")}
          />
        ) : (
          <CatalogView
            products={products}
            onOpenStudioInvoice={(productName) => {
              navigate(`/studio?tab=invoice&product=${encodeURIComponent(productName)}`);
            }}
            onOpenCustomerPortal={(email, orderNumber) => {
              setPortalPrefill({ email, code: orderNumber });
              navigate("/portal");
            }}
          />
        )}
      </main>

      <footer className="no-print w-full border-t border-slate-200/80 bg-slate-50/60 py-7 px-4 sm:px-8 lg:px-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium text-slate-700">
            © 2026 ZEROCODE Software Studio — Ekosistem Perangkat Lunak &amp; Layanan Digital
          </p>
          <span className="font-mono-code text-[11px] text-slate-400">
            {isStudio ? "INTERNAL STUDIO SESSION" : "ENTERPRISE & EDTECH SUITE"}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
