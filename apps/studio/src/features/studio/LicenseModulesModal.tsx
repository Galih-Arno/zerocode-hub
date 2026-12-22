import { notifyError } from "../../lib/notify";
import { useEffect, useState } from "react";
import { CheckCircle2, Layers, Plus, Save, X } from "lucide-react";
import { readApiError } from "../../lib/api";
import type { LicenseRow } from "./types";

interface AddonOption {
  code: string;
  name: string;
  category_tags?: string[];
}

export function LicenseModulesModal({
  token,
  license,
  onClose,
  onSaved,
}: {
  token: string;
  license: LicenseRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [presets, setPresets] = useState<AddonOption[]>([]);
  const [loadingAddons, setLoadingAddons] = useState(true);
  const [selected, setSelected] = useState<string[]>(
    (license.active_modules ?? []).map((m) => m.toLowerCase())
  );
  const [customCode, setCustomCode] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingAddons(true);
    fetch(`/api/v1/products/${encodeURIComponent(license.product_slug)}/addons`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (!active || !j?.success || !j.data?.addons) return;
        setPresets(j.data.addons.map((a: { code: string; name: string; category_tags?: string[] }) => ({
          code: a.code.toLowerCase(),
          name: a.name,
          category_tags: a.category_tags || [],
        })));
      })
      .catch(() => {
        if (active) setPresets([]);
      })
      .finally(() => {
        if (active) setLoadingAddons(false);
      });
    return () => {
      active = false;
    };
  }, [license.product_slug]);

  const toggle = (code: string) => {
    setSelected((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const addCustom = () => {
    const code = customCode.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!code) return;
    if (!selected.includes(code)) setSelected((prev) => [...prev, code]);
    setCustomCode("");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/licenses/${license.id}/modules`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ active_modules: selected }),
      });
      if (!res.ok) {
        notifyError(await readApiError(res, "Gagal menyimpan modul lisensi"));
        return;
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const extraCodes = selected.filter((c) => !presets.some((p) => p.code === c));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="zc-neu-card rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-300/60 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 font-mono-code text-[11px] font-bold uppercase text-indigo-700">
              <Layers className="h-3.5 w-3.5" /> Entitlement Modul
            </span>
            <h3 className="font-display text-lg font-extrabold text-slate-900 mt-0.5">{license.org}</h3>
            <p className="font-mono-code text-[11px] text-slate-500">{license.product} • {license.key}</p>
          </div>
          <button type="button" onClick={onClose} className="zc-neu-btn p-1.5 rounded-full text-slate-600 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          {loadingAddons ? (
            <p className="text-xs text-slate-500 py-3">Memuat daftar add-on dari database...</p>
          ) : presets.length > 0 ? presets.map((m) => {
            const active = selected.includes(m.code);
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => toggle(m.code)}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold border-2 cursor-pointer transition-colors ${
                  active
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                    : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400"
                }`}
              >
                <div>
                  <span>{m.name}</span>{" "}
                  <span className="font-mono-code text-[10px] opacity-70">({m.code})</span>
                </div>
                {active && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
              </button>
            );
          }) : (
            <p className="text-xs text-slate-500">Belum ada add-on terdaftar untuk produk ini. Tambahkan kode modul manual di bawah.</p>
          )}
        </div>

        {extraCodes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {extraCodes.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => toggle(code)}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-400 bg-indigo-50 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-indigo-800 cursor-pointer"
              >
                {code} <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="Kode modul kustom (opsional)"
            className="zc-neu-inset flex-1 rounded-xl px-3 py-2 text-xs text-slate-900"
          />
          <button type="button" onClick={addCustom} className="zc-neu-btn inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Tambah
          </button>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="zc-neu-btn rounded-full px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer">Batal</button>
          <button type="button" disabled={saving} onClick={handleSave} className="zc-neu-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold cursor-pointer disabled:opacity-50">
            <Save className="h-3.5 w-3.5" /> {saving ? "Menyimpan..." : "Simpan Modul"}
          </button>
        </div>
      </div>
    </div>
  );
}
