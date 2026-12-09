import { useEffect, useState } from "react";
import { KeyRound, PlusCircle, TicketCheck } from "lucide-react";

interface ClientLicense {
  id: string; org: string; product: string; model: string; status: string; key: string;
}

export function AdminConsole() {
  const [items, setItems] = useState<ClientLicense[]>([]);
  const [org, setOrg] = useState("");
  const [email, setEmail] = useState("");
  const [slug, setSlug] = useState("raporin");
  const [model, setModel] = useState("SUBSCRIPTION_ANNUAL");
  const [loading, setLoading] = useState(false);

  const loadLicenses = async () => {
    try {
      const res = await fetch("/api/v1/licenses");
      const json = await res.json();
      if (json.success) setItems(json.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadLicenses(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org.trim() || !email.trim()) return;
    setLoading(true);
    try {
      await fetch("/api/v1/licenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ org_name: org.trim(), pic_email: email.trim(), product_slug: slug, license_model: model })
      });
      setOrg(""); setEmail("");
      await loadLicenses();
    } finally { setLoading(false); }
  };

  return (
    <section className="space-y-6">
      <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <PlusCircle className="h-4 w-4 text-emerald-600" /> Terbitkan Lisensi Klien (PostgreSQL Lokal)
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
              <div className="flex items-center gap-2">
                <code className="rounded bg-slate-100 px-2.5 py-1 text-xs font-mono text-slate-800">{item.key}</code>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  <TicketCheck className="h-3 w-3" /> {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
