import { useState } from "react";
import { KeyRound, PlusCircle, TicketCheck } from "lucide-react";

interface ClientLicense {
  id: string;
  org: string;
  product: string;
  model: string;
  status: string;
  key: string;
}

const INITIAL_LICENSES: ClientLicense[] = [
  { id: "1", org: "Tirta Perkasa Karaoke", product: "Tirta POS", model: "Jual Putus", status: "ACTIVE", key: "ZC-TIRTA-2026-001" },
  { id: "2", org: "Paparu Coffee & Eatery", product: "Paparu POS", model: "Jual Putus", status: "ACTIVE", key: "ZC-PAPARU-2026-001" },
  { id: "3", org: "SMK PGRI Pasir Sakti", product: "Raporin", model: "Pilot / Tahunan", status: "TRIAL", key: "ZC-RAPORIN-2026-001" }
];

export function AdminConsole() {
  const [items, setItems] = useState<ClientLicense[]>(INITIAL_LICENSES);
  const [org, setOrg] = useState("");
  const [product, setProduct] = useState("Raporin");
  const [model, setModel] = useState("Langganan Tahunan");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!org.trim()) return;
    const prefix = product.split(" ")[0].toUpperCase();
    const key = `ZC-${prefix}-2026-${String(items.length + 1).padStart(3, "0")}`;
    setItems([{ id: String(Date.now()), org: org.trim(), product, model, status: "ACTIVE", key }, ...items]);
    setOrg("");
  };

  return (
    <section className="space-y-6">
      <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <PlusCircle className="h-4 w-4 text-emerald-600" /> Terbitkan Lisensi / Klien Baru
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Nama Sekolah / Usaha" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <select value={product} onChange={(e) => setProduct(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option>Raporin</option><option>Paparu POS</option><option>Tirta POS</option><option>Sakti SIMS</option>
          </select>
          <select value={model} onChange={(e) => setModel(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option>Langganan Tahunan</option><option>Jual Putus</option><option>Uji Coba (Trial)</option>
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
          Generate License Key
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <KeyRound className="h-4 w-4 text-slate-700" /> Daftar Klien & Kunci Lisensi Aktif
        </h3>
        <div className="divide-y divide-slate-100">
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
