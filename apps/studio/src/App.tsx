import { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import { AdminPanel } from "./features/admin/AdminPanel";
import type { Product } from "./features/catalog/CatalogView";
import { FALLBACK_PRODUCTS } from "./lib/fallbackProducts";

export function App() {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);

  const fetchProducts = () => {
    fetch("/api/v1/products")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (j?.success && Array.isArray(j.data) && j.data.length > 0) setProducts(j.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="no-print sticky top-0 z-40 w-full border-b-2 border-slate-950 bg-white">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="font-mono-code text-3xl font-black leading-none text-indigo-600 select-none">
              ;
            </span>
            <div className="border-l border-slate-200 pl-2.5">
              <span className="font-display font-black tracking-tight text-xl text-slate-950 block leading-none">
                ZEROCODE
              </span>
              <span className="font-mono-code text-[10px] font-semibold uppercase tracking-widest text-indigo-600 mt-1 block">
                ISOLATED STUDIO CONTROL PLANE
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 text-lime-300 px-3.5 py-1 font-mono-code text-[11px] font-bold">
            <Shield className="h-3.5 w-3.5" /> INTERNAL OPERATIONS ONLY
          </span>
        </div>
      </header>
      <main className="flex-1 w-full">
        <AdminPanel products={products} onProductsUpdated={fetchProducts} />
      </main>
    </div>
  );
}

export default App;
