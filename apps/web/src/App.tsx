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
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100 selection:bg-violet-500 selection:text-white">
      <header className="no-print sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#07090e]/85 backdrop-blur-xl">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-3 group text-left">
            <div className="h-9 w-9 rounded-xl border border-violet-400/40 bg-gradient-to-br from-violet-600/30 to-emerald-500/20 flex items-center justify-center text-violet-300 shadow-[0_0_20px_rgba(139,92,246,0.3)] group-hover:border-emerald-400 group-hover:text-emerald-300 transition-all">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display font-bold tracking-tight text-xl text-white block leading-none">
                ZEROCODE<span className="text-violet-400">.</span>
              </span>
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isStudio ? "SYS://CONTROL-PLANE" : "EST.2026 // SOFTWARE STUDIO"}
              </span>
            </div>
          </button>

          {isStudio ? (
            <button
              onClick={() => navigate("/")}
              className="cyber-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-900/90 px-3.5 py-1.5 font-mono-code text-xs font-bold text-slate-200 hover:border-violet-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-violet-400" /> EXIT STUDIO
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3.5 py-1 font-mono-code text-[11px] font-bold text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" /> RELEASE 2026.4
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

      <footer className="no-print w-full border-t border-slate-800/80 bg-[#05070b] py-6 px-4 sm:px-8 lg:px-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium text-slate-300">© 2026 ZEROCODE Software Studio — Ekosistem Perangkat Lunak &amp; Layanan Digital</p>
          <div className="flex items-center gap-3 font-mono-code text-[11px]">
            {isStudio ? <span className="text-violet-400">RUST-AXUM // POSTGRES-16</span> : <span className="text-slate-500">ENTERPRISE &amp; EDTECH SUITE</span>}
            <button
              onClick={() => navigate(isStudio ? "/" : "/studio")}
              title={isStudio ? "Kembali ke Etalase Publik" : "Akses Studio Internal"}
              className="rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 text-slate-400 hover:border-violet-400 hover:text-violet-300 transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
