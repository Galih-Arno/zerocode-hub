import { useEffect, useState } from "react";
import { Check, Layers, Save } from "lucide-react";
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

interface DraftState {
  pm: string;
  py: string;
  active: boolean;
}

const formatRibuan = (digits: string) => {
  const clean = digits.replace(/\D/g, "");
  if (!clean) return "0";
  return Number(clean).toLocaleString("id-ID");
};

const parseDigits = (val: string) => Math.max(0, Number(val.replace(/\D/g, "")) || 0);

function CurrencyInput({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (digits: string) => void;
  ariaLabel: string;
}) {
  return (
    <div className="inline-flex items-center rounded-xl border-2 border-slate-900 bg-white focus-within:ring-2 focus-within:ring-indigo-500/40 overflow-hidden shadow-[2px_2px_0px_#0f172a]">
      <span className="select-none border-r border-slate-200 bg-slate-100 px-2.5 py-1.5 font-mono-code text-[11px] font-bold text-slate-600">
        Rp
      </span>
      <input
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        value={formatRibuan(value)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        className="w-28 bg-white px-2.5 py-1.5 text-right font-mono-code text-xs font-bold text-slate-900 focus:outline-none tabular-nums"
      />
    </div>
  );
}

export function ProductAddonsManager({ token, products }: { token: string; products: ProductLite[] }) {
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug || "kantorin");
  const [addons, setAddons] = useState<AddonRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  const loadAddons = (slug: string) => {
    fetch(`/api/v1/addons?product_slug=${encodeURIComponent(slug)}&include_inactive=true`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (!j?.success || !Array.isArray(j.data)) return;
        const rows: AddonRow[] = j.data;
        setAddons(rows);
        const init: Record<string, DraftState> = {};
        for (const a of rows) {
          init[a.id] = {
            pm: String(Math.round(a.price_monthly_idr)),
            py: String(Math.round(a.price_yearly_idr)),
            active: a.is_active,
          };
        }
        setDrafts(init);
      })
      .catch(() => setNotice({ ok: false, msg: "Gagal memuat daftar add-on dari server." }));
  };

  useEffect(() => {
    if (selectedSlug) loadAddons(selectedSlug);
  }, [selectedSlug]);

  const isDirty = (a: AddonRow) => {
    const d = drafts[a.id];
    if (!d) return false;
    return (
      parseDigits(d.pm) !== Math.round(a.price_monthly_idr) ||
      parseDigits(d.py) !== Math.round(a.price_yearly_idr) ||
      d.active !== a.is_active
    );
  };

  const handleSave = async (addon: AddonRow) => {
    const d = drafts[addon.id];
    if (!d) return;
    setBusyId(addon.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/v1/admin/addons/${addon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          price_monthly_idr: parseDigits(d.pm),
          price_yearly_idr: parseDigits(d.py),
          is_active: d.active,
        }),
      });
      if (!res.ok) {
        setNotice({ ok: false, msg: await readApiError(res, `Gagal memperbarui add-on ${addon.name}`) });
        return;
      }
      setSavedId(addon.id);
      setNotice({ ok: true, msg: `Harga add-on "${addon.name}" berhasil diperbarui.` });
      window.setTimeout(() => setSavedId((cur) => (cur === addon.id ? null : cur)), 2000);
      loadAddons(selectedSlug);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="zc-neu-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900/10 pb-4">
        <div className="space-y-0.5">
          <h4 className="font-display font-black text-base text-slate-950 flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-600" /> Kelola Harga Add-On À La Carte
          </h4>
          <p className="text-xs text-slate-600">
            Ubah tarif bulanan, tahunan, atau status aktif setiap modul langsung dari database.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => { setSelectedSlug(p.slug); setNotice(null); }}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wide cursor-pointer transition-all ${
                selectedSlug === p.slug ? "zc-neu-btn-primary text-white" : "zc-neu-btn text-slate-700"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className={`rounded-2xl border-2 border-slate-950 px-4 py-2.5 text-xs font-bold ${notice.ok ? "bg-lime-300 text-slate-950" : "bg-rose-200 text-rose-950"}`}>
          {notice.msg}
        </div>
      )}

      {addons.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">Belum ada add-on terdaftar untuk produk ini.</p>
      ) : (
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="text-[10px] font-black uppercase tracking-widest text-slate-500 border-b-2 border-slate-900/10">
              <tr>
                <th className="py-2.5 pr-3">Modul / Kode</th>
                <th className="py-2.5 pr-3">Kategori</th>
                <th className="py-2.5 pr-3">Bulanan</th>
                <th className="py-2.5 pr-3">Tahunan</th>
                <th className="py-2.5 pr-3 text-center">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {addons.map((a) => {
                const d = drafts[a.id] || { pm: "0", py: "0", active: true };
                const dirty = isDirty(a);
                const justSaved = savedId === a.id;
                return (
                  <tr key={a.id} className={`transition-colors hover:bg-indigo-50/40 ${!d.active ? "opacity-60" : ""}`}>
                    <td className="py-3 pr-3 align-middle">
                      <p className="font-bold text-slate-950 leading-tight">{a.name}</p>
                      <span className="mt-1 inline-block rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono-code text-[10px] font-semibold text-slate-600">
                        {a.code}
                      </span>
                    </td>
                    <td className="py-3 pr-3 align-middle">
                      <div className="flex flex-wrap gap-1 max-w-[190px]">
                        {(a.category_tags || []).length > 0 ? a.category_tags.map((tag) => (
                          <span key={tag} className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono-code text-[10px] font-bold text-indigo-700">
                            {tag}
                          </span>
                        )) : <span className="text-slate-400">-</span>}
                      </div>
                    </td>
                    <td className="py-3 pr-3 align-middle">
                      <CurrencyInput
                        ariaLabel={`Harga bulanan ${a.name}`}
                        value={d.pm}
                        onChange={(pm) => setDrafts((prev) => ({ ...prev, [a.id]: { ...d, pm } }))}
                      />
                    </td>
                    <td className="py-3 pr-3 align-middle">
                      <CurrencyInput
                        ariaLabel={`Harga tahunan ${a.name}`}
                        value={d.py}
                        onChange={(py) => setDrafts((prev) => ({ ...prev, [a.id]: { ...d, py } }))}
                      />
                    </td>
                    <td className="py-3 pr-3 align-middle text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={d.active}
                        onClick={() => setDrafts((prev) => ({ ...prev, [a.id]: { ...d, active: !d.active } }))}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-slate-950 transition-colors ${d.active ? "bg-emerald-400" : "bg-slate-200"}`}
                      >
                        <span className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white border border-slate-900 transform transition-transform mt-0.5 ${d.active ? "translate-x-5" : "translate-x-0.5"}`} />
                      </button>
                    </td>
                    <td className="py-3 align-middle text-right">
                      <button
                        type="button"
                        disabled={busyId === a.id || (!dirty && !justSaved)}
                        onClick={() => handleSave(a)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-black cursor-pointer transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                          justSaved
                            ? "border-2 border-slate-950 bg-lime-300 text-slate-950"
                            : "zc-neu-btn-primary text-white"
                        }`}
                      >
                        {justSaved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                        {busyId === a.id ? "Simpan..." : justSaved ? "Tersimpan" : "Simpan"}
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
