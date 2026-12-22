import { notifyError } from "../../lib/notify";
import { useEffect, useState } from "react";
import { Layers, Save } from "lucide-react";
import { readApiError } from "../../lib/api";

interface AddonRow {
  id: string;
  product_id: string;
  product_slug: string;
  code: string;
  name: string;
  description: string;
  category_tags: string[];
  price_monthly_idr: number;
  price_yearly_idr: number;
  is_active: boolean;
  sort_order: number;
}

interface ProductLite {
  id: string;
  slug: string;
  name: string;
}

export function ProductAddonsManager({ token, products }: { token: string; products: ProductLite[] }) {
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug || "kasirin");
  const [addons, setAddons] = useState<AddonRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { pm: string; py: string; active: boolean }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const loadAddons = (slug: string) => {
    fetch(`/api/v1/addons?product_slug=${encodeURIComponent(slug)}&include_inactive=true`)
      .then((r) => r.json())
      .then((j) => {
        if (!j?.success || !Array.isArray(j.data)) return;
        const rows: AddonRow[] = j.data;
        setAddons(rows);
        const init: Record<string, { pm: string; py: string; active: boolean }> = {};
        for (const a of rows) {
          init[a.id] = {
            pm: String(Math.round(a.price_monthly_idr)),
            py: String(Math.round(a.price_yearly_idr)),
            active: a.is_active,
          };
        }
        setDrafts(init);
      })
      .catch((err) => console.warn("[ProductAddonsManager] fetch fallback:", err));
  };

  useEffect(() => {
    if (selectedSlug) loadAddons(selectedSlug);
  }, [selectedSlug]);

  const handleSave = async (addon: AddonRow) => {
    const d = drafts[addon.id];
    if (!d) return;
    setBusyId(addon.id);
    setMsg("");
    try {
      const res = await fetch(`/api/v1/admin/addons/${addon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          price_monthly_idr: Math.max(0, Number(d.pm) || 0),
          price_yearly_idr: Math.max(0, Number(d.py) || 0),
          is_active: d.active,
        }),
      });
      if (!res.ok) {
        notifyError(await readApiError(res, `Gagal memperbarui add-on ${addon.name}`));
        return;
      }
      setMsg(`Harga add-on "${addon.name}" berhasil diperbarui.`);
      loadAddons(selectedSlug);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="zc-neu-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-3">
        <div>
          <h4 className="font-display font-extrabold text-base text-slate-900 flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-600" /> Kelola Harga Add-On À La Carte
          </h4>
          <p className="text-xs text-slate-600">
            Ubah harga bulanan, tahunan, atau aktif/nonaktif setiap modul add-on langsung dari database.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => { setSelectedSlug(p.slug); setMsg(""); }}
              className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer transition-all ${
                selectedSlug === p.slug ? "zc-neu-btn-primary text-white" : "zc-neu-btn text-slate-700"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <p className="zc-neu-inset rounded-xl px-3.5 py-2 text-xs font-bold text-emerald-700">{msg}</p>
      )}

      {addons.length === 0 ? (
        <p className="text-xs text-slate-500 py-4 text-center">Belum ada add-on terdaftar untuk produk ini.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-300/60">
              <tr>
                <th className="py-2 pr-3">Modul / Kode</th>
                <th className="py-2 pr-3">Kategori</th>
                <th className="py-2 pr-3">Bulanan (Rp)</th>
                <th className="py-2 pr-3">Tahunan (Rp)</th>
                <th className="py-2 pr-3">Aktif</th>
                <th className="py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/40">
              {addons.map((a) => {
                const d = drafts[a.id] || { pm: "0", py: "0", active: true };
                return (
                  <tr key={a.id} className="hover:bg-white/40">
                    <td className="py-2.5 pr-3">
                      <p className="font-bold text-slate-900">{a.name}</p>
                      <span className="font-mono-code text-[10px] text-slate-500">{a.code}</span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono-code text-[10px] text-slate-600">
                      {(a.category_tags || []).join(", ") || "-"}
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={d.pm}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [a.id]: { ...d, pm: e.target.value } }))}
                        className="zc-neu-inset w-28 rounded-lg px-2.5 py-1.5 font-mono-code text-xs"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={d.py}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [a.id]: { ...d, py: e.target.value } }))}
                        className="zc-neu-inset w-28 rounded-lg px-2.5 py-1.5 font-mono-code text-xs"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="checkbox"
                        checked={d.active}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [a.id]: { ...d, active: e.target.checked } }))}
                        className="h-4 w-4 accent-indigo-600 cursor-pointer"
                      />
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        disabled={busyId === a.id}
                        onClick={() => handleSave(a)}
                        className="zc-neu-btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        <Save className="h-3 w-3" /> {busyId === a.id ? "..." : "Simpan"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
