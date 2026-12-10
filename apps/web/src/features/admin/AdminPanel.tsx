import { useEffect, useState } from "react";
import {
  KeyRound, LogOut, Plus, ShieldCheck, Eye, EyeOff, Package,
  Building2, CheckCircle2, Ban, Search, Sparkles
} from "lucide-react";
import { Product } from "../catalog/CatalogView";
import { InvoicePrintView } from "../print/InvoicePrintView";
import { FileSpreadsheet } from "lucide-react";

interface QuotationRow {
  id: string;
  quote_number: string;
  org_name: string;
  pic_name: string;
  pic_contact: string;
  product_slug: string;
  product_name: string;
  plan_type: string;
  notes?: string;
  status: string;
  created_at: string;
}

interface LicenseRow {
  id: string;
  license_key: string;
  org: string;
  product: string;
  license_type: string;
  status: string;
  max_seats: number;
}

export function AdminPanel({
  products,
  onProductsUpdated,
}: {
  products: Product[];
  onProductsUpdated: () => void;
}) {
  const [token, setToken] = useState<string>(() => localStorage.getItem("zc_admin_token") || "");
  const [email, setEmail] = useState("admin@zerocode.id");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState("");

  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get("tab") === "invoice" ? "invoice" : "licenses";
  const initialProd = params.get("product") || "Raporin";
  const [subTab, setSubTab] = useState<"licenses" | "quotations" | "products" | "invoice">(initialTab);
  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [invoiceProduct] = useState<string>(initialProd);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [search, setSearch] = useState("");

  const [orgName, setOrgName] = useState("");
  const [picEmail, setPicEmail] = useState("");
  const [productSlug, setProductSlug] = useState("raporin");
  const [licenseType, setLicenseType] = useState("SAAS_SUBSCRIPTION");

  const [pSlug, setPSlug] = useState("");
  const [pName, setPName] = useState("");
  const [pCat, setPCat] = useState("EDTECH_SAAS");
  const [pTagline, setPTagline] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pDemo, setPDemo] = useState("");

  const loadData = async (t: string) => {
    const res = await fetch("/api/v1/licenses", { headers: { Authorization: `Bearer ${t}` } });
    if (res.status === 401) {
      localStorage.removeItem("zc_admin_token");
      setToken("");
      return;
    }
    const json = await res.json();
    if (json.success) setLicenses(json.data);
    const qRes = await fetch("/api/v1/quotations", { headers: { Authorization: `Bearer ${t}` } });
    if (qRes.ok) {
      const qJson = await qRes.json();
      if (qJson.success) setQuotations(qJson.data);
    }
  };

  useEffect(() => {
    if (token) loadData(token);
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!json.success) return setErr(json.message || "Email atau kata sandi admin salah");
    localStorage.setItem("zc_admin_token", json.token);
    setToken(json.token);
  };

  const handleCreateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/licenses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        org_name: orgName,
        pic_email: picEmail,
        product_slug: productSlug,
        license_type: licenseType,
        max_seats: 100,
      }),
    });
    if (res.ok) {
      setOrgName("");
      setPicEmail("");
      loadData(token);
    }
  };

  const toggleStatus = async (id: string, current: string) => {
    const next = current === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    await fetch(`/api/v1/licenses/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: next }),
    });
    loadData(token);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        slug: pSlug.toLowerCase().trim(),
        name: pName,
        category: pCat,
        tagline: pTagline,
        description: pDesc,
        demo_url: pDemo || null,
      }),
    });
    if (res.ok) {
      setPSlug(""); setPName(""); setPTagline(""); setPDesc(""); setPDemo("");
      onProductsUpdated();
    }
  };

  if (!token) {
    return (
      <div className="min-h-[calc(100vh-8rem)] w-full flex items-center justify-center px-4 py-12 bg-gradient-to-b from-slate-100 to-slate-50">
        <form onSubmit={handleLogin} className="animate-fade-up w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-slate-950 font-black text-xl">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-emerald-600" />
              </div>
              Studio Admin
            </div>
            <button
              type="button"
              onClick={() => { setEmail("admin@zerocode.id"); setPassword("zerocode2026"); }}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
              title="Isi otomatis kredensial default lokal"
            >
              <Sparkles className="h-3 w-3" /> Isi Default Lokal
            </button>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            Portal kendali internal ZEROCODE untuk mengelola katalog produk komersial, aktivasi lisensi klien, dan penagihan.
          </p>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Email Administrator</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Kata Sandi</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi (.env)"
                className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 pr-10 text-sm focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {err && <p className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">{err}</p>}

          <button type="submit" className="w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-md">
            Masuk ke Studio Admin
          </button>
        </form>
      </div>
    );
  }

  const activeCount = licenses.filter((l) => l.status === "ACTIVE").length;
  const filteredLicenses = licenses.filter(
    (l) =>
      l.org.toLowerCase().includes(search.toLowerCase()) ||
      l.license_key.toLowerCase().includes(search.toLowerCase()) ||
      l.product.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-950">Studio Manajemen Komersial</h1>
          <p className="text-sm text-slate-500">Kontrol penuh portofolio produk jual dan penerbitan lisensi institusi klien.</p>
        </div>
        <button
          onClick={() => { localStorage.removeItem("zc_admin_token"); setToken(""); }}
          className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1c2420] bg-white bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" /> Keluar Sesi
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Produk Katalog", val: products.length, icon: Package, color: "text-emerald-600 bg-emerald-50" },
          { label: "Total Lisensi Terbit", val: licenses.length, icon: KeyRound, color: "text-cyan-600 bg-cyan-50" },
          { label: "Lisensi Status Aktif", val: activeCount, icon: CheckCircle2, color: "text-indigo-600 bg-indigo-50" },
          { label: "Institusi Klien", val: new Set(licenses.map((l) => l.org)).size, icon: Building2, color: "text-amber-600 bg-amber-50" },
        ].map((kpi, i) => (
          <div key={i} className="retro-card rounded-xl p-5 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
              <p className="text-2xl font-black text-slate-950 mt-1">{kpi.val}</p>
            </div>
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${kpi.color}`}>
              <kpi.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setSubTab("licenses")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            subTab === "licenses" ? "bg-[#0f1412] text-emerald-300 border border-[#1c2420] shadow-[2px_2px_0px_#059669]" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <KeyRound className="h-4 w-4" /> Manajemen Lisensi & Klien
        </button>
        <button
          onClick={() => setSubTab("quotations")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            subTab === "quotations" ? "bg-[#0f1412] text-emerald-300 border border-[#1c2420] shadow-[2px_2px_0px_#059669]" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Sparkles className="h-4 w-4 text-amber-400" /> Penawaran Masuk ({quotations.filter((q) => q.status === "NEW").length} Baru)
        </button>
        <button
          onClick={() => setSubTab("products")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            subTab === "products"
              ? "bg-[#0f1412] text-emerald-300 border border-[#1c2420] shadow-[2px_2px_0px_#059669]"
              : "retro-card rounded-xl text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Package className="h-4 w-4" /> Manajemen Produk Jual ({products.length})
        </button>
        <button
          onClick={() => setSubTab("invoice")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            subTab === "invoice" ? "bg-[#0f1412] text-emerald-300 border border-[#1c2420] shadow-[2px_2px_0px_#059669]" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" /> Invoice A4 & Tagihan
        </button>
      </div>

      {subTab === "invoice" ? (
        <InvoicePrintView defaultProduct={invoiceProduct} />
      ) : subTab === "licenses" ? (
        <div className="space-y-6">
          <form onSubmit={handleCreateLicense} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 retro-card rounded-xl p-5 shadow-sm">
            <input required placeholder="Nama Institusi / Klien" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm" />
            <input required type="email" placeholder="Email PIC Klien" value={picEmail} onChange={(e) => setPicEmail(e.target.value)} className="rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm" />
            <select value={productSlug} onChange={(e) => setProductSlug(e.target.value)} className="rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm bg-white">
              {products.map((p) => (
                <option key={p.id} value={p.slug}>{p.name}</option>
              ))}
            </select>
            <select value={licenseType} onChange={(e) => setLicenseType(e.target.value)} className="rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm bg-white">
              <option value="SAAS_SUBSCRIPTION">Langganan SaaS</option>
              <option value="PERPETUAL_ONPREMISE">Jual Putus (On-Premise)</option>
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors">
              <Plus className="h-4 w-4" /> Terbitkan Lisensi
            </button>
          </form>

          <div className="retro-card rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari klien, produk, atau serial key..."
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <span className="text-xs font-semibold text-slate-500">{filteredLicenses.length} lisensi ditampilkan</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Serial License Key</th>
                    <th className="px-5 py-3.5">Institusi Klien</th>
                    <th className="px-5 py-3.5">Produk</th>
                    <th className="px-5 py-3.5">Skema</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Kontrol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLicenses.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono-code text-xs font-bold text-slate-800">{item.license_key}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">{item.org}</td>
                      <td className="px-5 py-3.5 text-slate-700">{item.product}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">{item.license_type}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          item.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                        }`}>
                          {item.status === "ACTIVE" ? <CheckCircle2 className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => toggleStatus(item.id, item.status)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          {item.status === "ACTIVE" ? "Tangguhkan" : "Aktifkan"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : subTab === "quotations" ? (
        <div className="retro-card rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1c2420]/15 pb-3">
            <div>
              <span className="font-mono-code text-xs font-bold uppercase text-emerald-700">// LEAD_PIPELINE</span>
              <h2 className="font-display text-xl font-bold text-[#161d1a]">Permintaan Penawaran dari Etalase Publik</h2>
            </div>
            <span className="font-mono-code text-xs font-bold text-slate-600">Total: {quotations.length} tiket</span>
          </div>

          {quotations.length === 0 ? (
            <p className="text-sm text-slate-600 py-8 text-center bg-[#f6f3eb] rounded-lg border border-dashed border-[#1c2420]">
              Belum ada permintaan penawaran masuk. Calon klien dapat mengirimkannya melalui tombol "Ajukan Penawaran" di halaman depan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-[#1c2420] font-mono-code text-[11px] uppercase text-slate-600">
                    <th className="py-2.5 pr-3">Tiket</th>
                    <th className="py-2.5 pr-3">Instansi / Usaha</th>
                    <th className="py-2.5 pr-3">PIC &amp; Kontak</th>
                    <th className="py-2.5 pr-3">Produk &amp; Skema</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {quotations.map((q) => (
                    <tr key={q.id} className="hover:bg-[#f6f3eb]/70">
                      <td className="py-3 pr-3 font-mono-code text-xs font-bold text-emerald-700">{q.quote_number}</td>
                      <td className="py-3 pr-3">
                        <p className="font-bold text-[#161d1a]">{q.org_name}</p>
                        {q.notes && <p className="text-xs text-slate-500">{q.notes}</p>}
                      </td>
                      <td className="py-3 pr-3 text-xs">
                        <p className="font-semibold text-[#161d1a]">{q.pic_name}</p>
                        <p className="font-mono-code text-slate-600">{q.pic_contact}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs">
                        <p className="font-bold text-[#161d1a]">{q.product_name}</p>
                        <p className="text-slate-600">{q.plan_type}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <select
                          value={q.status}
                          onChange={async (e) => {
                            const status = e.target.value;
                            await fetch(`/api/v1/quotations/${q.id}/status`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                              body: JSON.stringify({ status }),
                            });
                            loadData(token);
                          }}
                          className="rounded border border-[#1c2420] bg-white px-2 py-1 font-mono-code text-xs font-bold"
                        >
                          <option value="NEW">NEW</option>
                          <option value="QUOTED">QUOTED</option>
                          <option value="INVOICED">INVOICED</option>
                          <option value="WON">WON</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={async () => {
                            await fetch(`/api/v1/quotations/${q.id}/status`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                              body: JSON.stringify({ status: "INVOICED" }),
                            });
                            window.location.href = `/studio?tab=invoice&product=${encodeURIComponent(q.product_name)}`;
                          }}
                          className="retro-btn rounded-lg bg-[#0f1412] px-3 py-1.5 font-mono-code text-xs font-bold text-amber-300 hover:bg-emerald-600 hover:text-white"
                        >
                          Buat Invoice A4 →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateProduct} className="lg:col-span-4 retro-card rounded-xl p-6 shadow-sm space-y-4 h-fit">
            <h3 className="font-extrabold text-base text-slate-950">Tambah Produk Baru ke Katalog</h3>
            <input required placeholder="Slug unik (mis: rapor-smk)" value={pSlug} onChange={(e) => setPSlug(e.target.value)} className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm" />
            <input required placeholder="Nama Produk Komersial" value={pName} onChange={(e) => setPName(e.target.value)} className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm" />
            <select value={pCat} onChange={(e) => setPCat(e.target.value)} className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm bg-white">
              <option value="EDTECH_SAAS">EDTECH_SAAS (Pendidikan & Sekolah)</option>
              <option value="POS_FNB">POS_FNB (Kasir Resto & Cafe)</option>
              <option value="POS_HOSPITALITY">POS_HOSPITALITY (Karaoke & Lounge)</option>
              <option value="ENTERPRISE_ERP">ENTERPRISE_ERP (Bisnis & Perusahaan)</option>
            </select>
            <input required placeholder="Tagline singkat produk" value={pTagline} onChange={(e) => setPTagline(e.target.value)} className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm" />
            <textarea required rows={3} placeholder="Deskripsi nilai jual & fitur utama produk..." value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm" />
            <input placeholder="URL Live Demo (opsional)" value={pDemo} onChange={(e) => setPDemo(e.target.value)} className="w-full rounded-lg border-2 border-[#1c2420] bg-white px-3.5 py-2.5 text-sm" />
            <button type="submit" className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors">
              <Plus className="h-4 w-4" /> Publikasikan Produk
            </button>
          </form>

          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4 h-fit">
            {products.map((prod) => (
              <div key={prod.id} className="retro-card rounded-xl p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">{prod.category}</span>
                  <span className="font-mono-code text-xs text-slate-400">{prod.slug}</span>
                </div>
                <h4 className="text-lg font-extrabold text-slate-950">{prod.name}</h4>
                <p className="text-xs font-semibold text-emerald-600">{prod.tagline}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{prod.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
