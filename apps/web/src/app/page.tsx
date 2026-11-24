'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { DemoModal } from '@/components/ui/DemoModal';
import { DEMO_PRESETS, DemoPreset } from '@/data/demoPresets';
import { WELLBEING_SOURCES } from '@/data/sources';
import {
  ArrowDownRight,
  ArrowUpRight,
  Compass,
  Radio,
  ShieldCheck,
  ExternalLink,
  Lock,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<DemoPreset | null>(null);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-teal-500 selection:text-black transition-colors overflow-x-hidden">
      <Navbar />

      <main className="flex-1">
        {/* =====================================================
            1. HERO SECTION (Awwwards Monumental Editorial)
        ===================================================== */}
        <section className="relative pt-12 pb-24 md:pt-20 md:pb-36 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          {/* Subtle Oceanic Glow behind typography */}
          <div className="absolute top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-teal-500/10 dark:bg-teal-400/5 blur-[140px] rounded-full pointer-events-none -z-10" />

          {/* Top Metadata Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-12 border-b hairline-border text-[11px] font-mono tracking-widest uppercase text-[var(--ink-muted)]">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
              <span>DETOXNET RESEARCH INITIATIVE</span>
            </div>
            <div className="flex items-center gap-6">
              <span>TECHCOMFEST 2027 // SUB-TEMA 3</span>
              <span className="hidden md:inline">SDG 3 : GOOD HEALTH & WELLBEING</span>
            </div>
          </div>

          {/* Asymmetric Monumental Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
            {/* Left Column: Monumental Headline (7 Cols) */}
            <div className="lg:col-span-7 space-y-8">
              <h1 className="font-display font-extrabold uppercase text-5xl sm:text-7xl md:text-8xl lg:text-[6.2rem] tracking-tighter leading-[0.9] text-[var(--ink)]">
                Menyelami <br />
                <span className="font-editorial italic font-normal tracking-tight text-teal-600 dark:text-teal-400 lowercase">
                  kebiasaan layar,
                </span> <br />
                Menemukan <br />
                <span className="font-editorial italic font-normal tracking-tight text-slate-500 dark:text-slate-400 lowercase">
                  kejernihan.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-xl font-normal pt-2">
                Ponsel pintar mencatat durasi layarmu secara pasif tanpa memahami kelelahan batinmu. DetoxNet membedah pola perilaku digitalmu lewat pembelajaran mesin, menyusun cermin persona yang jujur, dan memandumu naik kembali ke permukaan tanpa rasa bersalah.
              </p>

              {/* Action Buttons Row */}
              <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a
                  href="#demo"
                  className="px-8 py-4 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-display font-extrabold text-sm uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 active:scale-[0.98]"
                >
                  <span>Mulai Refleksi Mandiri</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href="#demo"
                  className="px-7 py-4 rounded-full border hairline-border hover:border-teal-500/60 bg-[var(--surface)] font-mono text-xs uppercase tracking-widest text-[var(--ink)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Uji Preset Demo (&lt; 30d)</span>
                </a>
              </div>

              {/* Privacy Guarantee Monospace Note */}
              <div className="pt-2 flex items-center gap-2 text-[11px] font-mono tracking-wider text-[var(--ink-muted)] uppercase">
                <Lock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Zero-Server Storage // Mode Tamu diproses 100% di browser lokal</span>
              </div>
            </div>

            {/* Right Column: Sonar Bathymetry & Depth Instrument (5 Cols) */}
            <div className="lg:col-span-5 relative">
              <div className="p-6 sm:p-8 rounded-3xl border hairline-border bg-[var(--surface)] shadow-2xl relative overflow-hidden space-y-6">
                {/* Sonar Radar Background Rings */}
                <div className="absolute -top-12 -right-12 w-64 h-64 border border-teal-500/10 rounded-full pointer-events-none" />
                <div className="absolute -top-4 -right-4 w-48 h-48 border border-teal-500/15 rounded-full pointer-events-none" />
                <div className="absolute top-4 right-4 w-32 h-32 border border-teal-500/20 rounded-full pointer-events-none" />

                {/* Instrument Header */}
                <div className="flex items-center justify-between border-b hairline-border pb-4 font-mono text-[10px] tracking-widest uppercase text-[var(--ink-muted)]">
                  <div className="flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 text-teal-500 animate-pulse" />
                    <span>TELEMETRY CONSOLE // MK-IV</span>
                  </div>
                  <span>LIVE SENSOR</span>
                </div>

                {/* Depth Gauge Metric */}
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-[var(--ink-muted)] block mb-1">
                    BATHYMETRIC DEPTH LEVEL
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-extrabold text-5xl sm:text-6xl text-[var(--ink)] tracking-tight">
                      -240<span className="text-2xl text-teal-600 dark:text-teal-400">M</span>
                    </span>
                    <span className="text-xs font-mono text-rose-500 uppercase tracking-widest">
                      [BATHYPELAGIC / ABYSS]
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] mt-2 leading-relaxed">
                    Durasi layar larut malam &gt; 4 jam menggeser ritme istirahat ke zona kedalaman kritis.
                  </p>
                </div>

                {/* 3 Strata Layers Display */}
                <div className="space-y-3 pt-2">
                  <div className="p-3.5 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-[var(--ink-muted)] block">STRATA 01 // PERMUKAAN</span>
                      <span className="font-bold text-xs text-[var(--ink)]">Screen Time Harian</span>
                    </div>
                    <span className="font-mono font-bold text-sm text-[var(--ink)]">8.5 Jam</span>
                  </div>

                  <div className="p-3.5 rounded-xl border border-teal-500/30 bg-teal-500/5 dark:bg-teal-950/20 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-teal-600 dark:text-teal-400 block">STRATA 02 // KEDALAMAN</span>
                      <span className="font-bold text-xs text-[var(--ink)]">Persona AI Terdeteksi</span>
                    </div>
                    <span className="font-mono font-bold text-xs text-teal-600 dark:text-teal-400 uppercase">Doomscroller</span>
                  </div>

                  <div className="p-3.5 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-[var(--ink-muted)] block">STRATA 03 // PEMULIHAN</span>
                      <span className="font-bold text-xs text-[var(--ink)]">Rencana 7 Hari</span>
                    </div>
                    <span className="font-mono font-bold text-xs text-[var(--ink)]">30m Jeda Kasur</span>
                  </div>
                </div>

                {/* Instrument Footer */}
                <div className="pt-2 flex items-center justify-between text-[10px] font-mono tracking-wider text-[var(--ink-muted)] uppercase border-t hairline-border">
                  <span>MODEL // K-MEANS + RF</span>
                  <span className="text-teal-600 dark:text-teal-400">ACCURACY // MONOTONIC</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            2. ARCHITECTURAL MARQUEE TICKER (Awwwards Style)
        ===================================================== */}
        <div className="border-b hairline-border bg-[var(--surface)] py-3 overflow-hidden select-none">
          <div className="flex items-center gap-12 whitespace-nowrap animate-marquee font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-muted)]">
            <span>CHAMPIONS OF THE DEEP</span>
            <span className="text-teal-500">•</span>
            <span>K-MEANS BEHAVIORAL PERSONA CLUSTERING</span>
            <span className="text-teal-500">•</span>
            <span>WHAT-IF DIGITAL SIMULATOR</span>
            <span className="text-teal-500">•</span>
            <span>RANDOM FOREST REGRESSION (R² &gt; 0.88)</span>
            <span className="text-teal-500">•</span>
            <span>GEMINI AI DETOX COACH</span>
            <span className="text-teal-500">•</span>
            <span>ZERO-SERVER STORAGE PRIVACY</span>
            <span className="text-teal-500">•</span>
            <span>SDG 3 : GOOD HEALTH AND WELLBEING</span>
          </div>
        </div>

        {/* =====================================================
            3. AUDIT ILMIAH MONOGRAPH (Section "Mengapa Penting")
        ===================================================== */}
        <section id="evidence" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 mb-12 border-b hairline-border">
            <div>
              <span className="text-xs font-mono tracking-[0.25em] text-teal-600 dark:text-teal-400 uppercase block mb-3">
                [SECTION 01] // AUDIT ILMIAH
              </span>
              <h2 className="font-display font-extrabold text-4xl sm:text-6xl text-[var(--ink)] uppercase tracking-tight">
                Data di Balik <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-teal-600 dark:text-teal-400">
                  disrupsi sirkadian.
                </span>
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
              Kami tidak menggunakan angka hiperbolik rekaan. Seluruh data diverifikasi langsung dari laporan epidemiologi dan survei asosiasi telekomunikasi terakreditasi.
            </p>
          </div>

          {/* Monograph Stat Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x hairline-border">
            {WELLBEING_SOURCES.map((source, idx) => (
              <div key={source.id} className={`py-8 md:py-0 ${idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'} flex flex-col justify-between space-y-8 group`}>
                <div className="space-y-4">
                  <span className="font-mono text-xs text-[var(--ink-muted)] uppercase tracking-widest block">
                    INDICATOR // 0{idx + 1}
                  </span>
                  <div className="font-display font-extrabold text-5xl sm:text-6xl text-[var(--ink)] tracking-tighter group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {source.metric}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                    {source.description}
                  </p>
                </div>

                <div className="pt-6 border-t hairline-border flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                  <span>{source.source_name} [{source.source_year}]</span>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded text-teal-600 hover:text-teal-400 transition"
                    aria-label={`Buka sumber ${source.source_name}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================
            4. DOSSIER 4 PERSONA DIGITAL (The Deep Archetypes)
        ===================================================== */}
        <section id="personas" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 mb-12 border-b hairline-border">
            <div>
              <span className="text-xs font-mono tracking-[0.25em] text-teal-600 dark:text-teal-400 uppercase block mb-3">
                [SECTION 02] // DOSSIER PERILAKU
              </span>
              <h2 className="font-display font-extrabold text-4xl sm:text-6xl text-[var(--ink)] uppercase tracking-tight">
                Empat Arketipe <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-slate-500 dark:text-slate-400">
                  penghuni kedalaman.
                </span>
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
              Algoritma K-Means kami mengelompokkan pola kebiasaan ke dalam centroid terstandarisasi z-score, memisahkan kebiasaan murni dari merek aplikasi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Persona 1 */}
            <div className="p-6 rounded-2xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-6 hover:border-teal-500/50 transition-all duration-300">
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-rose-500 uppercase">
                  <span>[ARKETIPE // 01]</span>
                  <span>RISIKO TINGGI</span>
                </div>
                <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Late-Night Doomscroller
                </h3>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed font-normal">
                  Terjebak scrolling video pendek di tempat tidur dalam kegelapan kamar. Gelombang blue-light menekan hormon melatonin dan memotong durasi fase REM tidur.
                </p>
              </div>
              <div className="pt-4 border-t hairline-border font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] space-y-1">
                <div>SCROLL MALAM: LEVEL 4-5</div>
                <div>RATA-RATA TIDUR: &lt; 5.5 JAM</div>
              </div>
            </div>

            {/* Persona 2 */}
            <div className="p-6 rounded-2xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-6 hover:border-teal-500/50 transition-all duration-300">
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-amber-500 uppercase">
                  <span>[ARKETIPE // 02]</span>
                  <span>RISIKO SEDANG</span>
                </div>
                <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Notification Chaser
                </h3>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed font-normal">
                  Refleks memeriksa layar setiap ada bunyi lonceng atau getaran. FOMO tinggi memecah fokus belajar menjadi potongan-potongan atensi mikro yang melelahkan.
                </p>
              </div>
              <div className="pt-4 border-t hairline-border font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] space-y-1">
                <div>NOTIFIKASI: &gt; 120 / HARI</div>
                <div>SKOR FOMO: 7 - 10</div>
              </div>
            </div>

            {/* Persona 3 */}
            <div className="p-6 rounded-2xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-6 hover:border-teal-500/50 transition-all duration-300">
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-orange-500 uppercase">
                  <span>[ARKETIPE // 03]</span>
                  <span>KEJENUHAN TINGGI</span>
                </div>
                <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Digital Overwhelmed
                </h3>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed font-normal">
                  Durasi layar kumulatif sangat tinggi karena perpaduan tugas kuliah, pekerjaan, dan pelarian media sosial. Memicu sindrom kejenuhan kognitif digital.
                </p>
              </div>
              <div className="pt-4 border-t hairline-border font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] space-y-1">
                <div>DURASI LAYAR: &gt; 8 JAM</div>
                <div>TINGKAT STRES: &ge; 7</div>
              </div>
            </div>

            {/* Persona 4 */}
            <div className="p-6 rounded-2xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-6 hover:border-teal-500/50 transition-all duration-300">
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-teal-600 dark:text-teal-400 uppercase">
                  <span>[ARKETIPE // 04]</span>
                  <span>SEIMBANG</span>
                </div>
                <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Mindful Navigator
                </h3>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed font-normal">
                  Memiliki kendali sadar atas interaksi digital. Menjaga batas waktu layar yang sehat dan mempertahankan durasi istirahat malam tanpa kompromi.
                </p>
              </div>
              <div className="pt-4 border-t hairline-border font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] space-y-1">
                <div>KONTROL LAYAR: SEIMBANG</div>
                <div>KUALITAS TIDUR: TERJAGA</div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            5. KONSOL DATA DEMO (< 30 DETIK EVALUASI JURI)
        ===================================================== */}
        <section id="demo" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 mb-12 border-b hairline-border">
            <div>
              <span className="text-xs font-mono tracking-[0.25em] text-teal-600 dark:text-teal-400 uppercase block mb-3">
                [SECTION 03] // KONSOL INTERAKTIF DEMO
              </span>
              <h2 className="font-display font-extrabold text-4xl sm:text-6xl text-[var(--ink)] uppercase tracking-tight">
                Uji Coba Cepat <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-teal-600 dark:text-teal-400">
                  tiga profil perilaku.
                </span>
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
              Dirancang khusus agar juri dan pengguna dapat memverifikasi inferensi Machine Learning &amp; Radar keseimbangan dalam hitungan detik.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {DEMO_PRESETS.map((preset, idx) => (
              <div
                key={preset.id}
                className="p-8 rounded-3xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-8 hover:border-teal-500/60 transition-all duration-300 group shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-widest uppercase text-[var(--ink-muted)] pb-4 border-b hairline-border">
                    <span>PROFIL PRESET // 0{idx + 1}</span>
                    <span className="font-bold text-[var(--ink)]">{preset.data.primary_platform}</span>
                  </div>

                  <h3 className="font-display font-bold text-2xl uppercase tracking-tight text-[var(--ink)] mt-6 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {preset.name}
                  </h3>

                  <p className="text-xs text-[var(--ink-muted)] mt-2 leading-relaxed">
                    {preset.subtitle}
                  </p>

                  <div className="mt-8 pt-4 border-t hairline-border font-mono text-xs space-y-2.5">
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>DURASI LAYAR</span>
                      <span className="font-bold text-[var(--ink)]">{preset.data.daily_screen_time_hours}H</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>JAM TIDUR</span>
                      <span className="font-bold text-[var(--ink)]">{preset.data.sleep_hours}H</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>LATE-NIGHT SCROLL</span>
                      <span className="font-bold text-[var(--ink)]">{preset.data.late_night_scrolling} / 5</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>NOTIFIKASI / HARI</span>
                      <span className="font-bold text-[var(--ink)]">{preset.data.notifications_per_day}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPreset(preset)}
                  className="w-full py-4 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-teal-600 hover:text-white font-mono text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <span>Buka Telemetri Persona</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================
            6. MANIFESTO & ETHICS DECLARATION
        ===================================================== */}
        <section className="py-24 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="p-8 sm:p-12 rounded-3xl border hairline-border bg-[var(--surface)] flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="text-[10px] font-mono tracking-[0.25em] text-teal-600 dark:text-teal-400 uppercase block">
                PRINSIP ETIKA DETOXNET
              </span>
              <h3 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight text-[var(--ink)]">
                Bermartabat Digital Tanpa Rasa Bersalah.
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed font-normal">
                DetoxNet adalah instrumen refleksi diri untuk mengembalikan kendali hidup pengguna, bukan pengadil moral dan bukan alat diagnosis medis. Kami menghormati otonomi pengguna dengan menyimpan data mode tamu 100% lokal.
              </p>
            </div>

            <a
              href="#demo"
              className="px-8 py-4 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-display font-extrabold text-sm uppercase tracking-wider transition-all shrink-0 active:scale-[0.98]"
            >
              Mulai Sekarang
            </a>
          </div>
        </section>
      </main>

      {/* Modal Pratinjau Demo Preset */}
      <DemoModal preset={selectedPreset} onClose={() => setSelectedPreset(null)} />

      <Footer />
    </div>
  );
}
