import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { CatalogView, Product } from "./features/catalog/CatalogView";
import { AdminPanel } from "./features/admin/AdminPanel";
import { CustomerPortalView } from "./features/portal/CustomerPortalView";

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "product-kasirin",
    slug: "kasirin",
    name: "KASIRIN",
    category: "POS ADAPTIF & HOSPITALITY",
    tagline: "Satu kasir offline-first yang menyesuaikan usahamu: KASIRIN Cafe, KASIRIN Karaoke, hingga KASIRIN UMKM.",
    description: "Platform POS modular dengan preset siap pakai—manajemen meja & resep F&B untuk kafe/resto, timer durasi room & happy hour untuk karaoke/lounge, serta kasir cepat & stok untuk UMKM maupun kebutuhan custom.",
    demo_url: "",
  },
  {
    id: "product-kantorin",
    slug: "kantorin",
    name: "KANTORIN",
    category: "MANAJEMEN KANTOR",
    tagline: "Kendali administrasi kantor, arsip surat, jadwal tim, dan laporan operasional harian dalam satu ruang kerja.",
    description: "Membantu perusahaan dan instansi merapikan alur persuratan, disposisi tugas, absensi & shift kerja, hingga rekap laporan operasional harian secara cepat tanpa tumpukan berkas manual.",
    demo_url: "",
  },
  {
    id: "product-raporin",
    slug: "raporin",
    name: "RAPORIN",
    category: "AKADEMIK & E-RAPOR",
    tagline: "Sistem e-rapor Kurikulum Merdeka sekolah dengan alur kerja offline-first tanpa drama Excel.",
    description: "Memudahkan guru mapel, wali kelas, kurikulum, dan kepala sekolah mengelola asesmen, deskripsi otomatis, leger nilai, hingga cetak dokumen rapor PDF terstandar.",
    demo_url: "",
  },
  {
    id: "product-skola",
    slug: "skola",
    name: "SKOLA",
    category: "MANAJEMEN SEKOLAH",
    tagline: "Pusat data induk siswa, rombongan belajar, mutasi, PTK, dan administrasi sekolah modern.",
    description: "Menyatukan pendataan siswa, pembagian rombel, mutasi akademik, dan arsip tata usaha sekolah dalam satu ekosistem ringkas yang terintegrasi penuh dengan RAPORIN.",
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