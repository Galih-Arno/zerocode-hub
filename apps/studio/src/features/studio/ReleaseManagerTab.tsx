import { notifyError } from "../../lib/notify";
import { useEffect, useState } from "react";
import { Download, PackageCheck, Save } from "lucide-react";
import { readApiError } from "../../lib/api";
import type { Product } from "../catalog/CatalogView";

interface ReleaseItem {
  id: string;
  product_slug: string;
  product_name: string;
  version: string;
  platform: string;
  download_url: string;
  sha256_checksum: string;
  release_notes: string;
  is_latest: boolean;
}

export function ReleaseManagerTab({ token, products }: { token: string; products: Product[] }) {
  const [releases, setReleases] = useState<ReleaseItem[]>([]);
  const [productSlug, setProductSlug] = useState(products[0]?.slug || "kasirin");
  const [version, setVersion] = useState("");
  const [platform, setPlatform] = useState("Windows 10/11 (64-bit) & Linux");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [checksum, setChecksum] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadReleases = () => {
    fetch("/api/v1/admin/releases", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((j) => { if (j.success) setReleases(j.data); })
      .catch((err) => console.warn("[ReleaseManagerTab] fetch fallback:", err));
  };

  useEffect(() => { loadReleases(); }, [token]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/releases", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          product_slug: productSlug,
          version,
          platform,
          download_url: downloadUrl,
          sha256_checksum: checksum || undefined,
          release_notes: notes,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        notifyError(await readApiError(res, "Gagal menyimpan rilis installer"));
        return;
      }
      setVersion("");
      setDownloadUrl("");
      setChecksum("");
      setNotes("");
      loadReleases();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="zc-neu-card zc-neu-stagger rounded-3xl p-6 space-y-4">
        <h3 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-emerald-600" /> Terbitkan Versi Installer Baru untuk Portal Pelanggan
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select value={productSlug} onChange={(e) => setProductSlug(e.target.value)} className="zc-neu-inset rounded-xl px-3 py-2 text-xs font-bold text-slate-900">
            {products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
          <input required value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Versi Rilis (Misal: v2.5.0-stable) *" className="zc-neu-inset rounded-xl px-3 py-2 text-xs font-mono-code text-slate-900" />
          <input required value={platform} onChange={(e) => setPlatform(e.target.value)} placeholder="Target OS / Platform *" className="zc-neu-inset rounded-xl px-3 py-2 text-xs text-slate-900" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={downloadUrl} onChange={(e) => setDownloadUrl(e.target.value)} placeholder="URL Unduhan Installer (https://...) *" className="zc-neu-inset rounded-xl px-3 py-2 text-xs font-mono-code text-slate-900" />
          <input value={checksum} onChange={(e) => setChecksum(e.target.value)} placeholder="SHA-256 Checksum File (Opsional)" className="zc-neu-inset rounded-xl px-3 py-2 text-xs font-mono-code text-slate-900" />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan Pembaruan / Changelog untuk Klien..." className="zc-neu-inset flex-1 rounded-xl px-3 py-2 text-xs text-slate-900" />
          <button disabled={saving} type="submit" className="zc-neu-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer">
            <Save className="h-3.5 w-3.5" /> {saving ? "Menyimpan..." : "Publikasikan Rilis"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {releases.map((r, idx) => (
          <div key={r.id} style={{ animationDelay: `${idx * 65}ms` }} className="zc-neu-card zc-neu-card-hover zc-neu-stagger rounded-3xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-display font-extrabold text-base text-slate-900">{r.product_name}</span>
              <span className={`zc-neu-pill rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-bold ${r.is_latest ? "text-emerald-700" : "text-slate-600"}`}>
                {r.version} {r.is_latest ? "• AKTIF DI PORTAL" : ""}
              </span>
            </div>
            <p className="text-xs text-slate-600">{r.release_notes || "Paket rilis resmi ZEROCODE."}</p>
            <p className="font-mono-code text-[10px] text-slate-500 truncate">Platform: {r.platform} • SHA256: {r.sha256_checksum}</p>
            <a href={r.download_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline pt-1">
              <Download className="h-3.5 w-3.5" /> {r.download_url}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
