import { useEffect, useState } from "react";
import { Terminal, Sparkles, ShieldCheck, FileSpreadsheet } from "lucide-react";
import { CatalogView, Product } from "./features/catalog/CatalogView";
import { AdminPanel } from "./features/admin/AdminPanel";
import { InvoicePrintView } from "./features/print/InvoicePrintView";

type Tab = "catalog" | "admin" | "invoice";

export function App() {
  const [tab, setTab] = useState<Tab>("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("Raporin — E-Raport Multi-Sekolah");

  const fetchProducts = () => {
    fetch("/api/v1/products")
      .then((r) => r.json())
      .then((res) => { if (res.success) setProducts(res.data); })
      .catch(() => {});
  };

  useEffect(() => { fetchProducts(); }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white">
      <header className="no-print sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-xl transition-all">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <button onClick={() => setTab("catalog")} className="flex items-center gap-3 group text-left">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-950/15 group-hover:scale-105 transition-transform">
              <Terminal className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <span className="font-black tracking-tight text-lg text-slate-950 block leading-none">
                ZEROCODE<span className="text-emerald-600">.</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Software Studio</span>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 sm:gap-2 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
            <button
              onClick={() => setTab("catalog")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-200 ${
                tab === "catalog" ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:text-slate-950 hover:bg-white/60"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> Katalog Produk
            </button>
            <button
              onClick={() => setTab("admin")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-200 ${
                tab === "admin" ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:text-slate-950 hover:bg-white/60"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Studio Admin
            </button>
            <button
              onClick={() => setTab("invoice")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-200 ${
                tab === "invoice" ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:text-slate-950 hover:bg-white/60"
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> Invoice A4
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full">
        {tab === "catalog" && (
          <CatalogView
            products={products}
            onSelectInvoice={(name) => {
              setSelectedProduct(name);
              setTab("invoice");
            }}
          />
        )}
        {tab === "admin" && <AdminPanel products={products} onProductsUpdated={fetchProducts} />}
        {tab === "invoice" && (
          <div className="w-full px-4 sm:px-8 lg:px-12 py-8 animate-fade-up">
            <InvoicePrintView defaultProduct={selectedProduct} />
          </div>
        )}
      </main>

      <footer className="no-print w-full border-t border-slate-200 bg-white py-6 px-4 sm:px-8 lg:px-12 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-medium text-slate-700">© 2026 ZEROCODE Software Studio — Ekosistem Perangkat Lunak & Layanan Digital Indonesia</p>
        <p>Powered by Rust Axum Engine • Lisensi On-Premise & Cloud SaaS</p>
      </footer>
    </div>
  );
}

export default App;
