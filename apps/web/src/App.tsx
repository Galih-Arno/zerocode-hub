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
          <button onClick={() => navigate("/")} className="flex items-center gap-2.5 group text-left cursor-pointer">
            <span
              aria-hidden="true"
              className="font-mono-code text-3xl font-black leading-none text-indigo-600 select-none transition-transform duration-200 group-hover:-translate-y-0.5"
            >
              ;
            </span>
            <div className="border-l border-slate-200 pl-2.5">
              <span className="font-display font-black tracking-tight text-xl text-slate-950 block leading-none">
                ZEROCODE
              </span>
              <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest text-slate-400 mt-1 block">
                {isStudio ? "CONTROL PLANE" : "SOFTWARE STUDIO"}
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