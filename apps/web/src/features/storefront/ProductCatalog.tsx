import { useEffect, useState } from "react";
import { Store, Music, GraduationCap, Building2, ArrowUpRight, Layers } from "lucide-react";

interface ProductRow {
  id: string; slug: string; name: string; category: string; tagline: string; description: string;
}

const ICON_MAP: Record<string, any> = {
  "paparu-pos": Store, "tirta-pos": Music, "raporin": GraduationCap, "sakti-sims": Building2
};

export function ProductCatalog({ onRequestQuote }: { onRequestQuote: (productName: string) => void }) {
  const [products, setProducts] = useState<ProductRow[]>([]);

  useEffect(() => {
    fetch("/api/v1/products")
      .then((r) => r.json())
      .then((j) => { if (j.success) setProducts(j.data); })
      .catch(console.error);
  }, []);

  return (
    <section className="space-y-6">
      <div className="rounded-2xl bg-slate-900 p-6 sm:p-10 text-white">
        <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
          ZEROCODE SOFTWARE STUDIO
        </span>
        <h1 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight">
          Solusi Perangkat Lunak Siap Pakai untuk Bisnis & Institusi Pendidikan
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
          Pilih lisensi jual putus atau langganan cloud terkelola dengan dukungan pembaruan berkala dan layanan teknis terpusat.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {products.map((p) => {
          const Icon = ICON_MAP[p.slug] || Layers;
          return (
            <div key={p.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    <Icon className="h-3.5 w-3.5" /> {p.category}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">{p.slug}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">{p.name}</h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500">{p.tagline}</p>
                <p className="mt-2 text-sm text-slate-600">{p.description}</p>
              </div>
              <button
                onClick={() => onRequestQuote(p.name)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Buat Penawaran / Invoice <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
