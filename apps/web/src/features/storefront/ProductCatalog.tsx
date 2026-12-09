import { Store, Music, GraduationCap, Building2, ArrowUpRight } from "lucide-react";

const PRODUCTS = [
  { slug: "paparu-pos", name: "Paparu POS", tag: "Cafe & Resto", model: "Jual Putus / Cloud", desc: "Kasir cepat, manajemen meja, resep stok bahan, & laporan laba rugi harian.", icon: Store },
  { slug: "tirta-pos", name: "Tirta POS", tag: "Karaoke & Lounge", model: "Jual Putus / Cloud", desc: "Billing durasi room otomatis, integrasi pesanan F&B room, & kontrol kasir.", icon: Music },
  { slug: "raporin", name: "Raporin", tag: "E-Rapor Multi-Sekolah", model: "Langganan Tahunan", desc: "Pengolahan nilai Kurikulum Merdeka & SMK offline-first tanpa kirim Excel manual.", icon: GraduationCap },
  { slug: "sakti-sims", name: "Sakti SIMS", tag: "Manajemen Sekolah", model: "Langganan Institusi", desc: "Master data siswa, GTK, presensi, mutasi, dan administrasi akademik terpadu.", icon: Building2 }
];

export function ProductCatalog({ onRequestQuote }: { onRequestQuote: (productName: string) => void }) {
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
        {PRODUCTS.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.slug} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    <Icon className="h-3.5 w-3.5" /> {p.tag}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">{p.model}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">{p.name}</h2>
                <p className="mt-1 text-sm text-slate-600">{p.desc}</p>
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
