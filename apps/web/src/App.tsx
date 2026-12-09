import { useState } from "react";
import { ProductCatalog } from "./features/storefront/ProductCatalog";
import { AdminConsole } from "./features/studio-admin/AdminConsole";
import { InvoicePrintView } from "./features/print/InvoicePrintView";

type Tab = "catalog" | "admin" | "invoice";

export default function App() {
  const [tab, setTab] = useState<Tab>("catalog");
  const [selectedProduct, setSelectedProduct] = useState("Raporin");

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-lg font-black tracking-tight text-slate-900">ZEROCODE</span>
          <nav className="flex gap-1.5">
            {(["catalog", "admin", "invoice"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium capitalize ${
                  tab === t ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t === "catalog" ? "Katalog Produk" : t === "admin" ? "Studio Admin" : "Invoice A4"}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {tab === "catalog" && (
          <ProductCatalog onRequestQuote={(name) => { setSelectedProduct(name); setTab("invoice"); }} />
        )}
        {tab === "admin" && <AdminConsole />}
        {tab === "invoice" && <InvoicePrintView defaultProduct={selectedProduct} />}
      </main>
    </div>
  );
}
