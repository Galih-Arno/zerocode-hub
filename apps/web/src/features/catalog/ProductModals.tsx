import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Cpu, ExternalLink, Send, X } from "lucide-react";
import { readApiError } from "../../lib/api";
import type { Product } from "./CatalogView";
import { AddonConfigurator, useProductAddons } from "./AddonConfigurator";

export function ProductSpecModal({
  product,
  onClose,
  onRequestQuote,
}: {
  product: Product | null;
  onClose: () => void;
  onRequestQuote: (p: Product) => void;
}) {
  const { subCategories, addons, loading: addonsLoading } = useProductAddons(product?.slug ?? null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">("YEARLY");
  const [selectedModules, setSelectedModules] = useState<string[]>([]);

  if (!product) return null;
  const activeCat = selectedCategory || subCategories[0]?.code || "all";
  const toggleModule = (code: string) =>
    setSelectedModules((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 backdrop-blur-sm p-4 pt-6 pb-8 overflow-y-auto">
      <div className="animate-fade-up w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-slate-900 bg-white p-6 sm:p-8 shadow-[6px_6px_0_#0f172a] space-y-5 text-slate-900 my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-bold uppercase text-indigo-600">
              <Cpu className="h-3.5 w-3.5" /> MODULE_SPEC // {product.slug}
            </span>
            <h3 className="font-display text-2xl font-extrabold text-slate-950 mt-1">{product.name}</h3>
            <p className="text-sm font-semibold text-indigo-600">{product.tagline}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
          {product.description}
        </p>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="font-mono-code font-bold text-indigo-700">CLOUD TERKELOLA</p>
            <p className="text-slate-600 mt-1">Akses daring aman, SSL otomatis, dan pemeliharaan sistem terpusat tanpa repot teknis.</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <p className="font-mono-code font-bold text-emerald-700">SKEMA LANGGANAN</p>
            <p className="text-slate-600 mt-1">Pendampingan onboarding, pembaruan fitur berkala, dan dukungan teknis terkelola selama masa langganan.</p>
          </div>
        </div>

        <AddonConfigurator
          subCategories={subCategories}
          addons={addons}
          loading={addonsLoading}
          selectedCategory={activeCat}
          onCategoryChange={setSelectedCategory}
          cycle={cycle}
          onCycleChange={setCycle}
          selectedModules={selectedModules}
          onToggleModule={toggleModule}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          {product.demo_url && (
            <a
              href={product.demo_url}
              target="_blank"
              rel="noreferrer"
              className="ag-btn inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300"
            >
              Live Demo <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              const target = product;
              onClose();
              onRequestQuote(target);
            }}
            className="ag-btn inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-600"
          >
            Pilih Paket & Beli Lisensi <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function QuotationRequestModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const [orgName, setOrgName] = useState("");
  const [picName, setPicName] = useState("");
  const [picContact, setPicContact] = useState("");
  const [planType, setPlanType] = useState("Cloud SaaS Tahunan");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [quoteTicket, setQuoteTicket] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");

  if (!product) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/v1/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          org_name: orgName,
          pic_name: picName,
          pic_contact: picContact,
          product_slug: product.slug,
          product_name: product.name,
          plan_type: planType,
          notes,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setSubmitError(await readApiError(res, "Gagal mengirim permintaan penawaran"));
        return;
      }
      setQuoteTicket(json.data.quote_number);
    } catch {
      setSubmitError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4">
      <div className="animate-fade-up w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl space-y-5 text-slate-900">
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase text-indigo-600">// QUOTATION_REQUEST</span>
            <h3 className="font-display text-xl font-extrabold text-slate-950 mt-0.5">{product.name}</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        {quoteTicket ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2.5">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <div className="inline-block rounded-full bg-white border border-emerald-200 px-3.5 py-1 font-mono-code text-xs font-bold text-emerald-700">
              TIKET: {quoteTicket}
            </div>
            <p className="font-display font-extrabold text-slate-950">Permintaan Penawaran Tersimpan</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tim ZEROCODE telah menerima tiket <strong className="text-emerald-700">{quoteTicket}</strong> untuk <strong>{product.name}</strong> ({planType}) atas nama <strong>{orgName}</strong> dan akan segera menghubungi <strong>{picContact}</strong>.
            </p>
            <button type="button" onClick={onClose} className="ag-btn mt-2 rounded-full bg-slate-950 px-6 py-2 font-mono-code text-xs font-bold text-white">
              TUTUP
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block font-mono-code text-xs font-bold text-slate-700 mb-1">NAMA INSTANSI / SEKOLAH / USAHA</label>
              <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Contoh: Nama Sekolah / Nama Usaha" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-code text-xs font-bold text-slate-700 mb-1">NAMA PIC</label>
                <input required value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Penanggung jawab" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
              </div>
              <div>
                <label className="block font-mono-code text-xs font-bold text-slate-700 mb-1">WHATSAPP / EMAIL</label>
                <input required value={picContact} onChange={(e) => setPicContact(e.target.value)} placeholder="0812... / email@..." className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block font-mono-code text-xs font-bold text-slate-700 mb-1">SKEMA LISENSI</label>
              <select value={planType} onChange={(e) => setPlanType(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none">
                <option value="Cloud SaaS Tahunan">Cloud SaaS Tahunan (Terima Beres + Server)</option>
                <option value="Langganan Tahunan Enterprise">Langganan Tahunan (Paket Institusi / Enterprise)</option>
                <option value="Uji Coba / Demo Sandbox">Uji Coba / Demo Sandbox</option>
              </select>
            </div>
            <div>
              <label className="block font-mono-code text-xs font-bold text-slate-700 mb-1">CATATAN KEBUTUHAN (OPSIONAL)</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Jumlah siswa / cabang kasir / target implementasi" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
            </div>
            {submitError && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">{submitError}</p>
            )}
            <button disabled={submitting} type="submit" className="ag-btn w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 py-3 text-sm font-bold text-white hover:bg-indigo-600 disabled:opacity-50">
              <Send className="h-4 w-4" /> {submitting ? "Mengirim..." : "Kirim Permintaan Penawaran"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
