import { useEffect, useState } from "react";
import { Terminal, Lock, ArrowLeft, Radio } from "lucide-react";
import { CatalogView, Product } from "./features/catalog/CatalogView";
import { AdminPanel } from "./features/admin/AdminPanel";

export function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname);
  const [products, setProducts] = useState<Product[]>([]);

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

  const isStudio = path.startsWith("/studio");

  return (
    <div className="min-h-screen flex flex-col text-[#161d1a] selection:bg-amber-300 selection:text-slate-950">
      <header className="no-print sticky top-0 z-40 w-full border-b-2 border-[#1c2420] bg-[#f6f3eb]/95 backdrop-blur-md">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-3 group text-left">
            <div className="h-9 w-9 rounded-lg border-2 border-[#1c2420] bg-[#0f1412] flex items-center justify-center text-emerald-400 shadow-[2px_2px_0px_#1c2420] group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display font-bold tracking-tight text-xl text-[#161d1a] block leading-none">
                ZEROCODE<span className="text-emerald-600">.</span>
              </span>
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {isStudio ? "SYS://CONTROL-PLANE" : "EST.2026 // SOFTWARE STUDIO"}
              </span>
            </div>
          </button>

          {isStudio ? (
            <button
              onClick={() => navigate("/")}
              className="retro-btn inline-flex items-center gap-1.5 rounded-lg bg-[#fffdf9] px-3.5 py-1.5 font-mono-code text-xs font-bold text-[#161d1a]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> EXIT STUDIO
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline-flex items-center gap-2 rounded-md border border-[#1c2420] bg-[#fffdf9] px-3 py-1 font-mono-code text-[11px] font-bold text-[#161d1a] shadow-[2px_2px_0px_#1c2420]">
                <Radio className="h-3.5 w-3.5 text-emerald-600 animate-pulse" /> RELEASE 2026.4
              </span>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full">
        {isStudio ? (
          <AdminPanel products={products} onProductsUpdated={fetchProducts} />
        ) : (
          <CatalogView
            products={products}
            onOpenStudioInvoice={(productName) => {
              navigate(`/studio?tab=invoice&product=${encodeURIComponent(productName)}`);
            }}
          />
        )}
      </main>

      <footer className="no-print w-full border-t-2 border-[#1c2420] bg-[#fffdf9] py-5 px-4 sm:px-8 lg:px-12 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-semibold text-[#161d1a]">© 2026 ZEROCODE Software Studio — Ekosistem Perangkat Lunak & Layanan Digital</p>
        <div className="flex items-center gap-3 font-mono-code text-[11px]">
          {isStudio ? <span>RUST-AXUM // POSTGRES-16</span> : <span>ENTERPRISE &amp; EDTECH SUITE</span>}
          <button
            onClick={() => navigate(isStudio ? "/" : "/studio")}
            title={isStudio ? "Kembali ke Etalase Publik" : "Akses Studio Internal"}
            className="rounded border border-slate-300 p-1 text-slate-400 hover:border-[#1c2420] hover:text-[#161d1a] transition-colors"
          >
            <Lock className="h-3 w-3" />
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
