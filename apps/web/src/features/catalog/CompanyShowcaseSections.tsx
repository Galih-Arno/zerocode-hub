import { useState } from "react";
import { Building2, CheckCircle2, ChevronDown, MapPin, Quote, Users, ArrowUpRight, Zap } from "lucide-react";
import { Reveal, InteractiveTiltCard } from "./Reveal";
import { USE_CASES, TESTIMONIALS, FAQS } from "./showcaseData";
import { ShowcaseFooter } from "./ShowcaseFooter";

export function CompanyShowcaseSections({
  onExploreCatalog,
}: {
  onExploreCatalog: () => void;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-24">
      {/* SECTION 1: KASUS PENGGUNAAN NYATA */}
      <section id="kasus-penggunaan" className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 scroll-mt-24 space-y-10">
        <Reveal>
          <div className="max-w-3xl space-y-3">
            <span className="zc-badge-float inline-flex items-center gap-1.5 rounded-full border-2 border-slate-950 bg-lime-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-slate-950 shadow-[3px_3px_0px_#090d16]">
              <Zap className="h-3.5 w-3.5" /> SOLUSI NYATA DI LAPANGAN
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.08]">
              Dibangun untuk kerja lapangan yang sibuk,{" "}
              <span className="inline-block rounded-2xl bg-indigo-600 text-white px-3 py-0.5 rotate-1">
                bukan sekadar
              </span>{" "}
              pajangan layar.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Setiap fitur lahir dari riset langsung bersama guru, kepala sekolah, pemilik kedai kopi, dan pengelola venue di lapangan.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {USE_CASES.map((uc, idx) => {
            const Icon = uc.icon;
            return (
              <Reveal key={uc.title} delayMs={idx * 120}>
                <InteractiveTiltCard className="zc-neo-card h-full rounded-3xl bg-white overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className={`${uc.headerBg} p-5 flex items-center justify-between`}>
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-code text-[10px] font-black tracking-wider ${uc.pill}`}>
                        <Icon className="h-3.5 w-3.5" /> {uc.tag}
                      </span>
                      <span className="font-mono-code text-xs font-black opacity-85">0{idx + 1}</span>
                    </div>

                    <div className="p-6 space-y-4">
                      <h3 className="font-display text-xl font-black text-slate-950">{uc.title}</h3>

                      <div className="space-y-3 pt-2 border-t-2 border-dashed border-slate-200 text-xs sm:text-sm leading-relaxed">
                        <div className="rounded-2xl bg-rose-50/90 border border-rose-200 p-3.5">
                          <span className="font-mono-code text-[10px] font-black uppercase text-rose-600 block mb-1">
                            Masalah Klasik di Lapangan
                          </span>
                          <p className="text-slate-700">{uc.problem}</p>
                        </div>
                        <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3.5">
                          <span className="font-mono-code text-[10px] font-black uppercase text-emerald-700 block mb-1">
                            Cara ZEROCODE Membereskannya
                          </span>
                          <p className="text-slate-900 font-semibold">{uc.solution}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <button
                      onClick={onExploreCatalog}
                      className="zc-neo-btn zc-shimmer-btn w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white py-3 text-xs font-black uppercase tracking-wide cursor-pointer"
                    >
                      Cek Modul &amp; Harga Terkait <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </InteractiveTiltCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: TENTANG STUDIO & BASECAMP PASIR SAKTI, LAMPUNG TIMUR */}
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
              Karya rekayasa lokal dengan{" "}
              <span className="zc-gradient-text">performa kelas atas</span> untuk Indonesia.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Berbasis di <span className="font-bold text-white">Pasir Sakti, Kabupaten Lampung Timur, Provinsi Lampung</span>, ZEROCODE merancang ekosistem POS adaptif (KASIRIN), manajemen kantor modern (KANTORIN), serta sistem akademik sekolah (RAPORIN & SKOLA) yang ringan, anti-lemot, dan mudah dipahami siapa saja.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Kami percaya software yang hebat tidak harus rumit atau mahal berbelit-belit—cukup buka, pakai, dan rasakan pekerjaan harian selesai jauh lebih cepat.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Zero Bloatware & UI Super Responsif",
                "Arsitektur Offline-First Tahan Banting",
                "Harga Jelas Tanpa Biaya Tersembunyi",
                "Basecamp Aktif di Pasir Sakti, Lampung Timur",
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
                <span className="font-mono-code text-xs font-black text-lime-300">01 // KECEPATAN</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">&lt; 50ms</p>
                <p className="text-xs text-indigo-100 leading-relaxed">
                  Respons mesin backend Rust super cepat untuk validasi lisensi &amp; transaksi harian.
                </p>
              </InteractiveTiltCard>

              <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-700 border-2 border-white/20 p-6 space-y-2">
                <span className="font-mono-code text-xs font-black text-slate-950 bg-lime-300 px-2 py-0.5 rounded-md inline-block">02 // KETANGGUHAN</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">99.9%</p>
                <p className="text-xs text-emerald-50 leading-relaxed">
                  Tetap beroperasi penuh dengan penyimpanan lokal otomatis saat internet terputus.
                </p>
              </InteractiveTiltCard>

              <InteractiveTiltCard className="rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-700 border-2 border-white/20 p-6 space-y-2">
                <span className="font-mono-code text-xs font-black text-amber-200">03 // FLEKSIBILITAS</span>
                <p className="font-display text-3xl sm:text-5xl font-black text-white">3 Opsi</p>
                <p className="text-xs text-cyan-50 leading-relaxed">
                  Bebas pilih paket Bulanan, Tahunan, atau Jual Putus permanen sesuai kebutuhan.
                </p>
              </InteractiveTiltCard>

              <InteractiveTiltCard className="rounded-3xl bg-lime-300 text-slate-950 border-2 border-white p-6 space-y-2">
                <span className="font-mono-code text-xs font-black text-indigo-700">04 // BASECAMP</span>
                <p className="font-display text-2xl sm:text-3xl font-black leading-tight">Pasir Sakti</p>
                <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                  Lampung Timur, Lampung — dukungan teknis langsung dari tim developer pembuatnya.
                </p>
              </InteractiveTiltCard>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3: TESTIMONI PENGGUNA */}
      <section id="testimoni" className="scroll-mt-24 space-y-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 space-y-10">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-3">
                <span className="zc-badge-float inline-flex items-center gap-1.5 rounded-full border-2 border-slate-950 bg-cyan-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-slate-950 shadow-[3px_3px_0px_#090d16]">
                  <Users className="h-3.5 w-3.5" /> KATA MEREKA YANG SUDAH PAKAI
                </span>
                <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
                  Cerita nyata dari sekolah, bisnis, &amp; perusahaan mitra ZEROCODE.
                </h2>
              </div>
              <span className="font-mono-code text-xs font-bold text-slate-500">
                Arahkan kursor ke kartu untuk efek 3D &amp; jeda aliran
              </span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {TESTIMONIALS.map((t, idx) => (
              <Reveal key={`${t.author}-${t.org}`} delayMs={idx * 90}>
                <InteractiveTiltCard className={`zc-neo-card h-full rounded-3xl ${t.cardBg} p-7 flex flex-col justify-between space-y-6`}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`h-10 w-10 rounded-2xl border-2 border-slate-950 ${t.badgeBg} flex items-center justify-center`}>
                        <Quote className="h-4 w-4" />
                      </div>
                      <span className={`rounded-full border border-slate-950 px-3 py-1 font-mono-code text-[10px] font-black uppercase tracking-wider ${t.appBg}`}>
                        {t.app}
                      </span>
                    </div>
                    <blockquote className="text-sm font-medium text-slate-800 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="border-t-2 border-slate-950/15 pt-4">
                    <p className="font-display font-black text-base text-slate-950">{t.author}</p>
                    <p className="text-xs font-semibold text-slate-600">{t.role}</p>
                    <span className={`mt-2 inline-block rounded-full border border-slate-950 px-2.5 py-0.5 font-mono-code text-[10px] font-black ${t.badgeBg}`}>
                      {t.org}
                    </span>
                  </figcaption>
                </InteractiveTiltCard>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Kinetic Testimonial Ticker Ribbon (terus mengalir & berhenti saat disentuh) */}
        <div className="zc-marquee-wrap border-y-2 border-slate-950 bg-slate-950 py-4 overflow-hidden select-none">
          <div className="zc-marquee-track-left gap-4">
            {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
              <div
                key={`tick-${i}`}
                className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs text-white"
              >
                <span className={`rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-black ${t.badgeBg}`}>
                  {t.app}
                </span>
                <span className="font-bold text-lime-300">{t.author}</span>
                <span className="text-slate-300">({t.org})</span>
                <span className="text-cyan-300 font-mono-code text-[11px]">★ Verified Partner</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 sm:px-8 scroll-mt-24 space-y-8">
        <Reveal>
          <div className="text-center space-y-2">
            <span className="inline-block rounded-full border-2 border-slate-950 bg-amber-300 px-3.5 py-1 font-mono-code text-xs font-black uppercase tracking-widest text-slate-950">
              // TANYA JAWAB &amp; LISENSI
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-slate-950">
              Pertanyaan yang paling sering ditanyakan
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="space-y-3.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`zc-neo-card rounded-2xl overflow-hidden transition-colors ${
                    isOpen ? "bg-indigo-50" : "bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display font-black text-sm sm:text-base text-slate-950">{item.q}</span>
                    <span className={`h-8 w-8 rounded-full border-2 border-slate-950 flex items-center justify-center shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180 bg-lime-300" : "bg-white"}`}>
                      <ChevronDown className="h-4 w-4 text-slate-950" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t-2 border-dashed border-slate-950/15 pt-3">
                        {item.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>


      <ShowcaseFooter onExploreCatalog={onExploreCatalog} />
    </div>
  );
}
