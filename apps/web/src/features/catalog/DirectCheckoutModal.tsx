import { useEffect, useState } from "react";
import { X, ShoppingBag, Tag, CheckCircle2, Copy, CreditCard, Send, Check } from "lucide-react";
import type { Product } from "./CatalogView";

export interface ProductPlan {
  id: string;
  product_id: string;
  product_slug: string;
  product_name: string;
  plan_code: string;
  name: string;
  billing_cycle: string;
  price_idr: number;
  max_quota: number;
  features: string[];
  is_popular: boolean;
}

interface Props {
  product: Product | null;
  plans: ProductPlan[];
  onClose: () => void;
  onOpenPortal: (email: string, orderNumber: string) => void;
}

function buildFallbackPlans(product: Product): ProductPlan[] {
  if (product.slug === "kasirin") {
    return [
      {
        id: "fb-kasirin-umkm",
        product_id: product.id,
        product_slug: product.slug,
        product_name: product.name,
        plan_code: "KASIRIN-UMKM-1Y",
        name: "KASIRIN UMKM & Retail (1 Tahun)",
        billing_cycle: "YEARLY",
        price_idr: 1500000,
        max_quota: 1,
        features: ["Preset Toko, Warung, & Usaha Mikro", "Kasir Cepat, Barcode & Stok Barang", "Mode Offline-First + Laporan Harian"],
        is_popular: false,
      },
      {
        id: "fb-kasirin-pro",
        product_id: product.id,
        product_slug: product.slug,
        product_name: product.name,
        plan_code: "KASIRIN-PRO-1Y",
        name: "KASIRIN Pro All-in-One (1 Tahun)",
        billing_cycle: "YEARLY",
        price_idr: 2200000,
        max_quota: 1,
        features: ["Mode Kasir F&B/Retail + Room Karaoke Timer", "Offline-First & Auto Cloud Sync", "Manajemen Stok Resep & Happy Hour"],
        is_popular: true,
      },
      {
        id: "fb-kasirin-karaoke",
        product_id: product.id,
        product_slug: product.slug,
        product_name: product.name,
        plan_code: "KASIRIN-KARAOKE-1Y",
        name: "KASIRIN Karaoke & Lounge (1 Tahun)",
        billing_cycle: "YEARLY",
        price_idr: 2400000,
        max_quota: 1,
        features: ["Timer Durasi Room & Tarif Happy Hour", "Billing Room + Pesanan F&B Terpadu", "Anti Selisih Shift Kasir"],
        is_popular: false,
      },
      {
        id: "fb-kasirin-perpetual",
        product_id: product.id,
        product_slug: product.slug,
        product_name: product.name,
        plan_code: "KASIRIN-PERPETUAL",
        name: "KASIRIN Jual Putus (Lisensi Permanen)",
        billing_cycle: "ONE_TIME",
        price_idr: 4200000,
        max_quota: 1,
        features: ["Sekali Bayar Hak Pakai Selamanya", "Mode F&B/Retail & Room Billing Lengkap", "Pendampingan Instalasi Awal"],
        is_popular: false,
      },
    ];
  }

  if (product.slug === "kantorin") {
    return [
      {
        id: "fb-kantorin-office",
        product_id: product.id,
        product_slug: product.slug,
        product_name: product.name,
        plan_code: "KANTORIN-OFFICE-1Y",
        name: "KANTORIN Kantor & Perusahaan (1 Tahun)",
        billing_cycle: "YEARLY",
        price_idr: 1800000,
        max_quota: 1,
        features: ["Persuratan Digital, Disposisi & Arsip", "Jadwal Shift & Rekap Laporan Tim", "Akses Multi-Divisi & Dukungan Studio"],
        is_popular: true,
      },
    ];
  }

  if (product.slug === "skola") {
    return [
      {
        id: "fb-skola-school",
        product_id: product.id,
        product_slug: product.slug,
        product_name: product.name,
        plan_code: "SKOLA-SCHOOL-1Y",
        name: "SKOLA Terpadu (1 Tahun Ajaran)",
        billing_cycle: "YEARLY",
        price_idr: 2900000,
        max_quota: 1,
        features: ["Semua Modul Akademik & GTK", "Dashboard Kepala Sekolah", "Dukungan Teknis Prioritas"],
        is_popular: true,
      },
    ];
  }

  return [
    {
      id: "fb-raporin-monthly",
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      plan_code: "RAPORIN-MONTHLY",
      name: "RAPORIN Langganan Bulanan",
      billing_cycle: "MONTHLY",
      price_idr: 175000,
      max_quota: 1,
      features: ["Akses Penuh E-Rapor", "Cocok Uji Coba Semester"],
      is_popular: false,
    },
    {
      id: "fb-raporin-school",
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      plan_code: "RAPORIN-SCHOOL-1Y",
      name: "RAPORIN Sekolah (1 Tahun Ajaran)",
      billing_cycle: "YEARLY",
      price_idr: 1800000,
      max_quota: 1,
      features: ["Kurikulum Merdeka & SMK Lengkap", "Offline-First & Sync Cloud", "Cetak Rapor A4/F4 Otomatis"],
      is_popular: true,
    },
    {
      id: "fb-raporin-onetime",
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      plan_code: "RAPORIN-ONETIME",
      name: "RAPORIN Jual Putus (Lisensi Sekolah Permanen)",
      billing_cycle: "ONE_TIME",
      price_idr: 4500000,
      max_quota: 1,
      features: ["Instalasi Server Sekolah", "Lisensi Aktif Selamanya", "Bebas Iuran Tahunan"],
      is_popular: false,
    },
  ];
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export function DirectCheckoutModal({ product, plans, onClose, onOpenPortal }: Props) {
  const [selectedPlanCode, setSelectedPlanCode] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [picName, setPicName] = useState("");
  const [picPhone, setPicPhone] = useState("");
  const [picEmail, setPicEmail] = useState("");
  const [city, setCity] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER_BANK");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [orderResult, setOrderResult] = useState<{ order_number: string; subtotal: number; discount: number; total_amount: number } | null>(null);
  const [proofNote, setProofNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (plans.length > 0) {
      const def = plans.find((p) => p.is_popular) || plans[0];
      setSelectedPlanCode(def.plan_code);
    }
    setOrderResult(null);
    setConfirmed(false);
    setErr("");
  }, [product, plans]);

  if (!product) return null;

  const effectivePlans = plans.length > 0 ? plans : buildFallbackPlans(product);
  const activePlan = effectivePlans.find((p) => p.plan_code === selectedPlanCode) || effectivePlans[0];

  const submitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlan) return;
    setLoading(true);
    setErr("");
    try {
      const res = await fetch("/api/v1/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_code: activePlan.plan_code,
          customer_name: customerName,
          pic_name: picName,
          pic_phone: picPhone,
          pic_email: picEmail,
          city,
          promo_code: promoCode,
          payment_method: paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Gagal membuat pesanan");
      setOrderResult(json.data);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  const submitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderResult) return;
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`/api/v1/orders/${orderResult.order_number}/confirm-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pic_email: picEmail, payment_proof_note: proofNote }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Gagal mengirim konfirmasi");
      setConfirmed(true);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center p-4 sm:p-6 pt-10 pb-12 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 shadow-2xl relative my-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <X className="h-5 w-5" />
        </button>

        {!orderResult ? (
          <>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 text-indigo-700 px-3 py-1 text-xs font-semibold mb-2">
              <ShoppingBag className="h-3.5 w-3.5" /> PILIH SKEMA &amp; CHECKOUT LISENSI
            </div>
            <h3 className="font-display text-2xl font-extrabold text-slate-950">{product.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{product.tagline}</p>

            {/* Pilihan Paket Fleksibel */}
            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 mb-2">1. Pilih Skema Lisensi yang Sesuai Kebutuhan Anda:</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {effectivePlans.map((pl) => {
                  const selected = activePlan?.plan_code === pl.plan_code;
                  return (
                    <button
                      type="button"
                      key={pl.plan_code}
                      onClick={() => setSelectedPlanCode(pl.plan_code)}
                      className={`text-left rounded-2xl border p-3.5 transition-all relative ${
                        selected
                          ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20"
                          : "border-slate-200 bg-white hover:border-indigo-300"
                      }`}
                    >
                      {pl.is_popular && (
                        <span className="inline-block rounded-full bg-indigo-600 text-white font-mono-code text-[9px] font-bold px-2 py-0.5 mb-1">
                          POPULER
                        </span>
                      )}
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-slate-950 leading-snug">{pl.name}</span>
                        {selected && <Check className="h-4 w-4 text-indigo-600 shrink-0" />}
                      </div>
                      <p className="font-display text-base font-extrabold text-indigo-700 mt-1.5">{fmtRp(pl.price_idr)}</p>
                      <span className="block font-mono-code text-[10px] text-slate-400 mt-0.5">
                        {pl.billing_cycle === "ONE_TIME" ? "Sekali bayar selamanya" : pl.billing_cycle === "MONTHLY" ? "Per bulan" : "Per 12 bulan"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={submitCheckout} className="mt-5 space-y-3.5 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold text-slate-700">2. Lengkapi Data Institusi / Pemilik Usaha:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah / Usaha *</label>
                  <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Contoh: Nama Sekolah / Nama Usaha" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kota / Kabupaten *</label>
                  <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lampung" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama PIC / Penanggung Jawab *</label>
                  <input required value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Nama lengkap" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp Aktif *</label>
                  <input required value={picPhone} onChange={(e) => setPicPhone(e.target.value)} placeholder="0812xxxxxxxx" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email PIC (Untuk Portal & Lisensi) *</label>
                  <input required type="email" value={picEmail} onChange={(e) => setPicEmail(e.target.value)} placeholder="admin@instansi.id" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Metode Pembayaran</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-indigo-600 focus:outline-none">
                    <option value="TRANSFER_BANK">Transfer Bank (BCA / BRI / Mandiri)</option>
                    <option value="QRIS_INSTANT">QRIS / Virtual Account</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-indigo-600" /> Kode Promo (Opsional: ZEROCODE10 / SEKOLAH2026)
                </label>
                <input value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="Masukkan kode promo jika ada" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono-code uppercase focus:border-indigo-600 focus:outline-none" />
              </div>

              {err && <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{err}</p>}

              {activePlan && (
                <button disabled={loading} type="submit" className="w-full rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white font-semibold py-3 text-sm transition-colors">
                  {loading ? "Memproses Pesanan..." : `Buat Pesanan — ${activePlan.name} (${fmtRp(activePlan.price_idr)})`}
                </button>
              )}
            </form>
          </>
        ) : (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4" /> PESANAN BERHASIL DIBUAT
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Nomor Pesanan</span>
                <button onClick={() => navigator.clipboard.writeText(orderResult.order_number)} className="font-mono-code font-bold text-sm text-indigo-700 flex items-center gap-1.5">
                  {orderResult.order_number} <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Harga Paket</span>
                <span>{fmtRp(orderResult.subtotal)}</span>
              </div>
              {orderResult.discount > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-600 font-semibold">
                  <span>Diskon Promo</span>
                  <span>- {fmtRp(orderResult.discount)}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-2 flex items-center justify-between font-bold text-base text-slate-950">
                <span>Total Tagihan Transfer</span>
                <span className="text-indigo-700">{fmtRp(orderResult.total_amount)}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-slate-900 flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-indigo-600" /> Rekening Resmi ZEROCODE Software Studio:</p>
              <p>Bank BCA: <span className="font-mono-code font-bold">8890-1122-3344</span> a.n. ZEROCODE Software Studio</p>
              <p>Bank BRI: <span className="font-mono-code font-bold">0021-01-009988-50-1</span> a.n. ZEROCODE Software Studio</p>
            </div>

            {!confirmed ? (
              <form onSubmit={submitProof} className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700">Konfirmasi Bukti Transfer (Nama Pengirim / Jam / Ref Bank) *</label>
                <input required value={proofNote} onChange={(e) => setProofNote(e.target.value)} placeholder="Contoh: Transfer BCA a.n. Budi Santoso pukul 14:10" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none" />
                {err && <p className="text-xs text-rose-600">{err}</p>}
                <button disabled={loading} type="submit" className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 text-sm flex items-center justify-center gap-2">
                  <Send className="h-4 w-4" /> {loading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi Pembayaran"}
                </button>
              </form>
            ) : (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 space-y-3">
                <p className="font-semibold">Konfirmasi pembayaran diterima! Tim Studio akan segera mengaktifkan Serial License Key Anda.</p>
                <button onClick={() => { onClose(); onOpenPortal(picEmail, orderResult.order_number); }} className="w-full rounded-xl bg-slate-950 text-white font-semibold py-2.5 text-xs">
                  Buka Portal Pelanggan &amp; Pantau Status Lisensi →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
