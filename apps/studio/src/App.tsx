import { useEffect, useState } from "react";
import { LogOut, Shield } from "lucide-react";
import { AdminPanel } from "./features/admin/AdminPanel";
import type { Product } from "./features/catalog/CatalogView";
import { FALLBACK_PRODUCTS } from "./lib/fallbackProducts";

export function App() {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [token, setToken] = useState<string>(() => localStorage.getItem("zc_admin_token") || "");

  const fetchProducts = () => {
    fetch("/api/v1/products")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (j?.success && Array.isArray(j.data) && j.data.length > 0) setProducts(j.data);
      })
      .catch((err) => console.warn("[App] fetch fallback:", err));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("zc_admin_token");
    setToken("");
  };

  return (
    <div className="min-h-screen flex flex-col zc-neu-bg">
      <header className="no-print sticky top-0 z-40 w-full zc-neu-header">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div aria-hidden="true" className="zc-neu-btn h-9 w-9 rounded-xl flex items-center justify-center font-mono-code text-xl font-black text-indigo-600 select-none">
              ;
            </div>
            <div>
              <span className="font-display font-black tracking-tight text-xl text-slate-900 block leading-none">
                ZEROCODE
              </span>
              <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest text-indigo-600 mt-1 block">
                ISOLATED STUDIO CONTROL PLANE
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="zc-neu-pill hidden sm:inline-flex items-center gap-1.5 rounded-full text-indigo-700 px-3 py-1.5 font-mono-code text-[10px] font-bold">
              <Shield className="h-3.5 w-3.5 text-emerald-600" /> INTERNAL
            </span>
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="bg-rose-100 hover:bg-rose-200 border-2 border-slate-900 shadow-[2px_2px_0_#0f172a] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono-code text-[11px] font-extrabold text-rose-900 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Keluar Sesi
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 w-full">
        <AdminPanel
          token={token}
          onTokenChange={setToken}
          products={products}
          onProductsUpdated={fetchProducts}
        />
      </main>
    </div>
  );
}

export default App;
