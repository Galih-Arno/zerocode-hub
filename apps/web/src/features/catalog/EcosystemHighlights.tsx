import { Server, Shield, Zap, FileCheck2, KeyRound, Rocket } from "lucide-react";

export function EcosystemHighlights({ onScrollToCatalog }: { onScrollToCatalog: () => void }) {
  const pillars = [
    {
      icon: Zap,
      badge: "HIGH_THROUGHPUT",
      accent: "text-indigo-600 border-indigo-200 bg-indigo-50",
      title: "Performa Instan Tanpa Loading Panjang",
      desc: "Dibangun dengan mesin berkecepatan tinggi dan antarmuka modern yang ringan—kasir tetap melayani antrean dan guru menginput nilai tanpa lag meski di perangkat standar.",
    },
    {
      icon: Shield,
      badge: "OFFLINE_RESILIENCE",
      accent: "text-emerald-600 border-emerald-200 bg-emerald-50",
      title: "Tetap Berjalan Saat Koneksi Terputus",
      desc: "Mekanisme verifikasi lisensi cerdas dengan masa tenggang offline 14 hari menjaga operasional outlet dan ujian/rapor sekolah tetap aman dari gangguan internet.",
    },
    {
      icon: Server,
      badge: "FLEXIBLE_LICENSING",
      accent: "text-cyan-700 border-cyan-200 bg-cyan-50",
      title: "Fleksibel Cloud SaaS atau Server Mandiri",
      desc: "Tersedia paket langganan Cloud siap pakai maupun instalasi mandiri di VPS atau server instansi Anda dengan pembaruan fitur berkelanjutan.",
    },
  ];

  const steps = [
    { step: "01", icon: FileCheck2, title: "Ajukan Penawaran", desc: "Pilih modul aplikasi dan skema lisensi sesuai skala cabang atau jumlah siswa." },
    { step: "02", icon: KeyRound, title: "Terbit Invoice & Serial", desc: "Terima dokumen invoice resmi dan serial aktivasi digital ZC-XXXX setelah konfirmasi." },
    { step: "03", icon: Rocket, title: "Siap Operasional", desc: "Tim ZEROCODE mendampingi instalasi, migrasi master data, dan pelatihan tim Anda." },
  ];

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-14">
      <div className="grid md:grid-cols-3 gap-6">
        {pillars.map((item) => (
          <div key={item.badge} className="ag-card rounded-3xl p-7 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className={`h-11 w-11 rounded-2xl border flex items-center justify-center ${item.accent}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <span className="font-mono-code text-[10px] font-semibold tracking-wider text-slate-400">{item.badge}</span>
            </div>
            <h3 className="font-display text-lg font-extrabold text-slate-950">{item.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 via-white to-emerald-50/80 p-7 sm:p-10 shadow-[0_20px_50px_-20px_rgba(79,70,229,0.16)]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-indigo-600">
              // WORKFLOW_ONBOARDING
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
              Dari Konsultasi hingga Sistem Aktif dalam 3 Langkah
            </h2>
          </div>
          <button
            onClick={onScrollToCatalog}
            className="ag-btn rounded-full bg-slate-950 px-6 py-2.5 font-mono-code text-xs font-bold text-white hover:bg-indigo-600"
          >
            MULAI PILIH PRODUK ↑
          </button>
        </div>

        <div className="mt-7 grid md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.step} className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 space-y-2.5 shadow-2xs hover:border-indigo-300 transition-colors">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-extrabold text-indigo-600">LANGKAH {s.step}</span>
                <s.icon className="h-4 w-4 text-emerald-600" />
              </div>
              <h3 className="font-display text-lg font-extrabold text-slate-950">{s.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
