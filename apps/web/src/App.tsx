import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { CatalogView, Product } from "./features/catalog/CatalogView";
import { AdminPanel } from "./features/admin/AdminPanel";
import { CustomerPortalView } from "./features/portal/CustomerPortalView";

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "fallback-paparu-pos",
    slug: "paparu-pos",
    name: "Paparu POS",
    category: "POS & RETAIL",
    tagline: "Kasir outlet & F&B cepat dengan mode offline-first dan laporan harian terstruktur.",
    description: "Aplikasi kasir operasional untuk kedai, kafe, dan toko ritel yang tetap mencatat transaksi saat jaringan internet terputus lalu menyinkronkan data saat kembali online.",
    demo_url: "",
  },
  {
    id: "fallback-tirta-pos",
    slug: "tirta-pos",
    name: "Tirta POS",
    category: "HOSPITALITY & VENUE",
    tagline: "Manajemen billing durasi ruangan, paket layanan, dan pesanan F&B terpusat.",
    description: "Dirancang untuk pengelolaan room/venue dan kasir operasional dengan perhitungan waktu, paket promo, serta rekap transaksi yang akurat.",
    demo_url: "",
  },
  {
    id: "fallback-raporin",
    slug: "raporin",
    name: "Raporin",
    category: "AKADEMIK SEKOLAH",
    tagline: "Sistem e-rapor Kurikulum Merdeka & SMK dengan alur kerja offline-first.",
    description: "Memudahkan guru mapel, wali kelas, kurikulum, dan kepala sekolah dalam mengelola nilai, capaian pembelajaran, leger, dan dokumen rapor terstandar.",
    demo_url: "",
  },
  {
    id: "fallback-sakti-sims",
    slug: "sakti-sims",
    name: "Sakti SIMS",
    category: "SISTEM INFORMASI SEKOLAH",
    tagline: "Administrasi data induk siswa, rombel, mutasi, dan informasi akademik sekolah.",
    description: "Menyatukan pendataan siswa, rombongan belajar, mutasi, dan administrasi sekolah dalam satu alur kerja yang tertib dan mudah dipantau.",
    demo_url: "",
  },
];

export function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname);
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [portalPrefill, setPortalPrefill] = useState<{ email: string; code: string }>({ email: "", code: "" });
  const [scrollPct, setScrollPct] = useState(0);

  const navigate = (to: string) => {
    window.history.pushState({}, "", to);
    setPath(window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const fetchProducts = () => {
    setProducts((prev) => (prev.length > 0 ? prev : FALLBACK_PRODUCTS));
    fetch("/api/v1/products")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("API unavailable"))))
      .then((res) => {
        if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
          setProducts(res.data);
        }
      })
      .catch(() => {
        setProducts((prev) => (prev.length > 0 ? prev : FALLBACK_PRODUCTS));
      });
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
    const onScrollBar = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener("scroll", onScrollBar, { passive: true });
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScrollBar);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const isStudio = path === "/studio" || path.startsWith("/studio/");
  const isPortal = path === "/portal" || path.startsWith("/portal/");

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-indigo-600 selection:text-white">
      <header className="no-print sticky top-0 z-40 w-full border-b-2 border-slate-950 bg-white/90 backdrop-blur-xl">
        <div
          aria-hidden="true"
          style={{ width: `${scrollPct}%` }}
          className="h-1 bg-gradient-to-r from-lime-400 via-cyan-400 to-fuchsia-500 transition-[width] duration-75"
        />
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