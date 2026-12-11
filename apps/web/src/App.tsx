import { useEffect, useState } from "react";
import { Terminal, ArrowLeft, Radio, Sun, Moon } from "lucide-react";
import { CatalogView, Product } from "./features/catalog/CatalogView";
import { AdminPanel } from "./features/admin/AdminPanel";

export function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname);
  const [products, setProducts] = useState<Product[]>([]);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("zc_theme");
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("zc_theme", theme);
  }, [theme]);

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
  const isLight = theme === "light";

  return (
    <div className={`min-h-screen flex flex-col selection:bg-violet-500 selection:text-white ${isLight ? "bg-slate-50 text-slate-900" : "bg-[#07090e] text-slate-100"}`}>
      <header className={`no-print sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors ${
        isLight ? "border-slate-200/90 bg-white/85" : "border-slate-800/80 bg-[#07090e]/85"
      }`}>
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-3 group text-left">
            <div className="h-9 w-9 rounded-xl border border-violet-500/40 bg-gradient-to-br from-violet-600 to-emerald-500 flex items-center justify-center text-white shadow-[0_4px_16px_rgba(124,58,237,0.3)] group-hover:scale-105 transition-transform">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <span className={`font-display font-bold tracking-tight text-xl block leading-none ${isLight ? "text-slate-950" : "text-white"}`}>
                ZEROCODE<span className="text-violet-500">.</span>
              </span>
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isStudio ? "SYS://CONTROL-PLANE" : "EST.2026 // SOFTWARE STUDIO"}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheme(isLight ? "dark" : "light")}
              title={isLight ? "Beralih ke Obsidian Dark Mode" : "Beralih ke Crisp Light Mode"}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono-code text-xs font-bold transition-all ${
                isLight
                  ? "border-slate-200 bg-slate-100 text-slate-800 hover:border-violet-400 hover:bg-violet-50"
                  : "border-slate-800 bg-slate-900/90 text-slate-200 hover:border-violet-400 hover:text-white"
              }`}
            >
              {isLight ? <Moon className="h-3.5 w-3.5 text-violet-600" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
              <span className="hidden sm:inline">{isLight ? "DARK" : "LIGHT"}</span>
            </button>

            {isStudio ? (
              <button
                onClick={() => navigate("/")}
                className="cyber-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 font-mono-code text-xs font-bold text-slate-200 hover:border-violet-400 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-violet-400" /> EXIT STUDIO
              </button>
            ) : (
              <span className={`hidden sm:inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono-code text-[11px] font-bold ${
                isLight
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-emerald-500/30 bg-emerald-950/50 text-emerald-300"
              }`}>
                <Radio className="h-3.5 w-3.5 text-emerald-500 animate-pulse" /> RELEASE 2026.4
              </span>
            )}
          </div>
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

      <footer className={`no-print w-full border-t py-6 px-4 sm:px-8 lg:px-12 text-xs transition-colors ${
        isLight ? "border-slate-200 bg-white text-slate-600" : "border-slate-800/80 bg-[#05070b] text-slate-400"
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className={`font-medium ${isLight ? "text-slate-800" : "text-slate-300"}`}>
            © 2026 ZEROCODE Software Studio — Ekosistem Perangkat Lunak &amp; Layanan Digital
          </p>
          <span className="font-mono-code text-[11px] text-slate-500">
            {isStudio ? "INTERNAL STUDIO SESSION" : "ENTERPRISE & EDTECH SUITE"}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
