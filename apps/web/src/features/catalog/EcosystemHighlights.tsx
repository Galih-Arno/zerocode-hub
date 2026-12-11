import { Server, Shield, Zap, CheckCircle2, FileCheck2, KeyRound, Rocket } from "lucide-react";

export function EcosystemHighlights({ onScrollToCatalog }: { onScrollToCatalog: () => void }) {
  const pillars = [
    {
      icon: Zap,
      badge: "HIGH_THROUGHPUT",
      title: "Performa Instan Tanpa Loading Panjang",
      desc: "Dibangun dengan mesin Rust dan antarmuka modern yang ringan—kasir tetap melayani antrean dan guru menginput nilai tanpa lag meski di perangkat standar.",
    },
    {
      icon: Shield,
      badge: "OFFLINE_RESILIENCE",
      title: "Tetap Berjalan Saat Koneksi Terputus",
      desc: "Mekanisme verifikasi lisensi cerdas dengan masa tenggang offline 14 hari menjaga operasional outlet dan ujian/rapor sekolah tetap aman dari gangguan internet.",
    },
    {
      icon: Server,
      badge: "FLEXIBLE_LICENSING",
      title: "Bebas Pilih Cloud SaaS atau Jual Putus",
      desc: "Mulai dari langganan Cloud terima beres hingga lisensi permanen (On-Premise) di server lokal instansi Anda dengan kendali penuh atas basis data.",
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
          <div key={item.badge} className="retro-card rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl border border-[#1c2420] bg-emerald-100 flex items-center justify-center text-emerald-800">
                <item.icon className="h-5 w-5" />
              </div>
              <span className="font-mono-code text-[10px] font-bold tracking-wider text-slate-500">{item.badge}</span>
            </div>
            <h3 className="font-display text-lg font-bold text-[#161d1a]">{item.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border-2 border-[#1c2420] bg-[#0f1412] text-[#f6f3eb] p-6 sm:p-10 shadow-[6px_6px_0px_#059669]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-emerald-500/20 pb-6">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase tracking-widest text-amber-400">
              // WORKFLOW_ONBOARDING
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Dari Konsultasi hingga Sistem Aktif dalam 3 Langkah
            </h2>
          </div>
          <button
            onClick={onScrollToCatalog}
            className="retro-btn rounded-xl bg-amber-400 px-5 py-2.5 font-mono-code text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
          >
            MULAI PILIH PRODUK ↑
          </button>
        </div>

        <div className="mt-7 grid md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.step} className="rounded-xl border border-emerald-500/25 bg-[#151d1a] p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-extrabold text-emerald-400">LANGKAH {s.step}</span>
                <s.icon className="h-4 w-4 text-amber-400" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">{s.title}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
