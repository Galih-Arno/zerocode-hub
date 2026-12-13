import { Building2, CheckCircle2, MapPin } from "lucide-react";
import { Reveal, InteractiveTiltCard } from "./Reveal";

export function StudioAboutSection() {
  return (
    <section id="tentang-perusahaan" className="relative overflow-hidden border-y-2 border-slate-950 bg-[#07080F] text-white py-20 scroll-mt-20">
      <div aria-hidden="true" className="zc-cyber-grid pointer-events-none absolute inset-0 opacity-80" />
      <div aria-hidden="true" className="animate-aurora pointer-events-none absolute -top-20 right-10 h-80 w-80 rounded-full bg-indigo-600/30 blur-[110px]" />
      <div aria-hidden="true" className="animate-aurora pointer-events-none absolute bottom-0 left-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-[110px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <Reveal className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-400/15 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-cyan-300">
              <Building2 className="h-3.5 w-3.5" /> ZEROCODE SOFTWARE STUDIO
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/40 bg-lime-300/15 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-wider text-lime-300">
              <MapPin className="h-3.5 w-3.5" /> Pasir Sakti, Lampung Timur, Lampung
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
            Rekayasa perangkat lunak modern dengan{" "}
            <span className="zc-gradient-text">performa tinggi</span> untuk Indonesia.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Berbasis di <span className="font-bold text-white">Pasir Sakti, Kabupaten Lampung Timur, Provinsi Lampung</span>, ZEROCODE membangun ekosistem perangkat lunak kasir adaptif (KASIRIN), manajemen kantor (KANTORIN), dan sistem akademik sekolah (RAPORIN &amp; SKOLA) yang ringan, cepat, dan mudah dioperasikan oleh seluruh tim Anda.
          </p>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Kami merancang setiap aplikasi agar langsung siap digunakan tanpa konfigurasi rumit atau biaya tersembunyi—sehingga tim Anda dapat fokus melayani pelanggan dan siswa.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              "Antarmuka Ringan & Super Responsif",
              "Arsitektur Offline-First Siap Pakai",
              "Skema Harga Transparan & Fleksibel",
              "Dukungan Teknis Langsung dari Studio",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-100">
                <CheckCircle2 className="h-4 w-4 text-lime-300 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={120} className="lg:col-span-6">
          <div className="grid grid-cols-2 gap-4">
            <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 border-2 border-white/20 p-6 space-y-2">
              <span className="font-mono-code text-xs font-black text-lime-300">01 • PERFORMA TINGGI</span>
              <p className="font-display text-3xl sm:text-5xl font-black text-white">&lt; 50ms</p>
              <p className="text-xs text-indigo-100 leading-relaxed">
                Mesin backend Rust berkecepatan tinggi untuk validasi lisensi dan sinkronisasi data harian.
              </p>
            </InteractiveTiltCard>

            <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-700 border-2 border-white/20 p-6 space-y-2">
              <span className="font-mono-code text-xs font-black text-slate-950 bg-lime-300 px-2 py-0.5 rounded-md inline-block">02 • KEANDALAN OFFLINE</span>
              <p className="font-display text-3xl sm:text-5xl font-black text-white">99.9%</p>
              <p className="text-xs text-emerald-50 leading-relaxed">
                Penyimpanan lokal otomatis menjaga aplikasi tetap beroperasi penuh saat jaringan internet terputus.
              </p>
            </InteractiveTiltCard>

            <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-700 border-2 border-white/20 p-6 space-y-2">
              <span className="font-mono-code text-xs font-black text-amber-200">03 • LISENSI FLEKSIBEL</span>
              <p className="font-display text-3xl sm:text-5xl font-black text-white">3 Opsi</p>
              <p className="text-xs text-cyan-50 leading-relaxed">
                Tersedia paket langganan Bulanan, Tahunan, dan Lisensi Permanen sekali bayar.
              </p>
            </InteractiveTiltCard>

            <InteractiveTiltCard className="rounded-3xl bg-lime-300 text-slate-950 border-2 border-white p-6 space-y-2">
              <span className="font-mono-code text-xs font-black text-indigo-700">04 • DUKUNGAN LANGSUNG</span>
              <p className="font-display text-2xl sm:text-3xl font-black leading-tight">Pasir Sakti</p>
              <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                Lampung Timur, Lampung — pendampingan teknis dan pembaruan berkala dari tim pengembang ZEROCODE.
              </p>
            </InteractiveTiltCard>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
