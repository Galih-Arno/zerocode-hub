import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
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
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && e.key.toLowerCase() === "s") || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l")) {
        e.preventDefault();
        window.history.pushState({}, "", "/studio");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const isStudio = path === "/studio" || path.startsWith("/studio/");
  const isPortal = path === "/portal" || path.startsWith("/portal/");

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-indigo-600 selection:text-white">
      <header className="no-print sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-3 group text-left cursor-pointer">
            <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm ring-1 ring-slate-900/10 transition-transform duration-200 group-hover:scale-105">
              <span className="font-mono-code text-base font-black tracking-tighter text-white">
                0<span className="text-indigo-400">;</span>
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-2 ring-white" />
            </span>
            <div>
              <span className="font-display font-black tracking-tight text-xl text-slate-950 flex items-baseline leading-none">
                ZEROCODE<span className="font-mono-code text-indigo-600 font-black ml-[1px]">;</span>
              </span>
              <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest text-slate-400 mt-1 block">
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

    </div>
  );
}

export default App;