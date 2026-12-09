import { useEffect, useState } from "react";
import { KeyRound, PlusCircle, TicketCheck, Lock, LogOut, Copy, Check, Ban, RefreshCw } from "lucide-react";

interface ClientLicense {
  id: string; org: string; product: string; model: string; status: string; key: string;
}

export function AdminConsole() {
  const [token, setToken] = useState<string>(() => localStorage.getItem("zc_admin_token") || "");
  const [loginEmail, setLoginEmail] = useState("admin@zerocode.id");
  const [loginPass, setLoginPass] = useState("");
  const [authError, setAuthError] = useState("");

  const [items, setItems] = useState<ClientLicense[]>([]);
  const [org, setOrg] = useState("");
  const [email, setEmail] = useState("");
  const [slug, setSlug] = useState("raporin");
  const [model, setModel] = useState("SUBSCRIPTION_ANNUAL");
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("zc_admin_token");
    setToken("");
    setItems([]);
  };

  const loadLicenses = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      const res = await fetch("/api/v1/licenses", {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const json = await res.json();
      if (json.success) setItems(json.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { if (token) loadLicenses(token); }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setAuthError(json.message || "Gagal masuk");
        return;
      }
      localStorage.setItem("zc_admin_token", json.token);
      setToken(json.token);
      setLoginPass("");
    } catch {
      setAuthError("Tidak dapat terhubung ke server API");
    } finally { setLoading(false); }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org.trim() || !email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/v1/licenses", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ org_name: org.trim(), pic_email: email.trim(), product_slug: slug, license_model: model })
      });
      if (res.status === 401) return handleLogout();
      setOrg(""); setEmail("");
      await loadLicenses();
    } finally { setLoading(false); }
  };

  const toggleStatus = async (item: ClientLicense) => {
    const next = item.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    const res = await fetch(`/api/v1/licenses/${item.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: next })
    });
    if (res.status === 401) return handleLogout();
    await loadLicenses();
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  };

  if (!token) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-slate-900">
          <Lock className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold">Masuk Studio Admin</h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">Area khusus pengelola ZEROCODE untuk menerbitkan dan mengatur lisensi klien.</p>
        <form onSubmit={handleLogin} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Email Admin</label>
            <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Kata Sandi</label>
            <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
          </div>
          {authError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{authError}</p>}
          <button disabled={loading} type="submit" className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
            {loading ? "Memverifikasi..." : "Masuk ke Studio Admin"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
        <span className="text-xs font-medium text-slate-600">Sesi Admin Aktif • <strong className="text-slate-900">ZEROCODE Studio</strong></span>
        <button onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
          <LogOut className="h-3.5 w-3.5" /> Keluar
        </button>
      </div>

      <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <PlusCircle className="h-4 w-4 text-emerald-600" /> Terbitkan Lisensi Klien
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Nama Sekolah / Usaha" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email PIC Klien" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
          <select value={slug} onChange={(e) => setSlug(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="raporin">Raporin</option>
            <option value="paparu-pos">Paparu POS</option>
            <option value="tirta-pos">Tirta POS</option>
            <option value="sakti-sims">Sakti SIMS</option>
          </select>
          <select value={model} onChange={(e) => setModel(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="SUBSCRIPTION_ANNUAL">Langganan Tahunan</option>
            <option value="ONE_TIME">Jual Putus</option>
            <option value="TRIAL">Uji Coba (Trial)</option>
          </select>
        </div>
        <button disabled={loading} type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
          {loading ? "Menyimpan..." : "Generate & Simpan License Key"}
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <KeyRound className="h-4 w-4 text-slate-700" /> Daftar Klien & Kunci Lisensi ({items.length})
        </h3>
        <div className="divide-y divide-slate-100">
          {items.length === 0 && <p className="text-sm text-slate-500 py-4">Belum ada lisensi di database.</p>}
          {items.map((item) => (
            <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
              <div>
                <p className="font-semibold text-sm text-slate-900">{item.org}</p>
                <p className="text-xs text-slate-500">{item.product} • {item.model}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <code className="rounded bg-slate-100 px-2.5 py-1 text-xs font-mono text-slate-800">{item.key}</code>
                <button onClick={() => copyKey(item.key)} title="Salin Key" className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50">
                  {copiedKey === item.key ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  item.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                }`}>
                  {item.status === "ACTIVE" ? <TicketCheck className="h-3 w-3" /> : <Ban className="h-3 w-3" />} {item.status}
                </span>
                <button onClick={() => toggleStatus(item)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50">
                  <RefreshCw className="h-3 w-3" /> {item.status === "ACTIVE" ? "Tangguhkan" : "Aktifkan"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
