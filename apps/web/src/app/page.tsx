'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { DemoModal } from '@/components/ui/DemoModal';
import { DEMO_PRESETS, DemoPreset } from '@/data/demoPresets';
import { WELLBEING_SOURCES } from '@/data/sources';
import {
  Sparkles,
  ArrowRight,
  Compass,
  Layers,
  HeartPulse,
  ExternalLink,
  ShieldCheck,
  Moon,
  BellRing,
  BatteryCharging,
  Anchor,
  SlidersHorizontal,
  CalendarCheck2,
  Lock,
} from 'lucide-react';

export default function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<DemoPreset | null>(null);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[var(--bg)] text-[var(--ink)] transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* =====================================================
            1. HERO SECTION (Persuade & Experience Mode)
            Metafora: Menyelam ke Kedalaman Kebiasaan Digital
        ===================================================== */}
        <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 px-4 sm:px-6 max-w-6xl mx-auto">
          {/* Subtle Background Glow: Ocean Teal (Non-Slop, Soft Ambient) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-teal-500/10 dark:bg-teal-400/5 blur-[120px] rounded-full pointer-events-none -z-10" />

          <div className="text-center max-w-3xl mx-auto">
            {/* Context Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 text-xs font-semibold mb-6 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>Champions of the Deep · SDG 3: Digital Wellbeing</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-[var(--ocean)] tracking-tight leading-[1.12]">
              Menyelami Kebiasaan Layar, Menemukan Kejernihan Pikiran.
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-2xl mx-auto font-normal">
              Bukan sekadar mencatat jam layar pasif. DetoxNet menganalisis pola perilaku digitalmu, menyusun cermin persona AI, dan memandumu naik kembali ke permukaan lewat langkah pemulihan 7 hari tanpa rasa bersalah.
            </p>

            {/* Interactive Call to Action */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <a
                href="#demo"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[var(--accent)] hover:brightness-105 text-white font-semibold shadow-md transition flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <span>Mulai Refleksi Mandiri</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#demo"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--surface-border)] font-semibold text-[var(--ink)] hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Coba Data Demo (&lt; 30 Detik)</span>
              </a>
            </div>

            {/* Zero-Server Storage Microcopy */}
            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <Lock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>Privasi Terjaga: Mode Tamu (Guest) memproses data 100% lokal di browser Anda.</span>
            </div>
          </div>

          {/* =====================================================
              Depth Layers Visualizer (Metafora Kedalaman Laut)
          ===================================================== */}
          <div className="mt-14 max-w-4xl mx-auto p-1.5 rounded-2xl bg-gradient-to-b from-teal-500/20 via-slate-200/40 to-slate-200/10 dark:from-teal-500/20 dark:via-slate-800/40 dark:to-slate-800/10 border border-[var(--surface-border)] shadow-xl">
            <div className="bg-[var(--surface)] rounded-xl p-5 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs divide-y md:divide-y-0 md:divide-x divide-[var(--surface-border)]">
              {/* Layer 1: Permukaan */}
              <div className="space-y-2 pt-2 md:pt-0">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span className="font-bold uppercase tracking-wider text-[10px]">Lapisan 1: Permukaan</span>
                </div>
                <h3 className="font-extrabold text-sm text-[var(--ocean)]">Durasi Layar & Notifikasi</h3>
                <p className="text-[var(--ink-muted)] leading-relaxed">
                  Angka jam pasif yang biasa ditampilkan ponsel: durasi layar harian, jumlah notifikasi, dan jam buka aplikasi.
                </p>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--surface-border)] font-mono text-slate-700 dark:text-slate-300">
                  <span>Screen time: </span>
                  <strong className="text-teal-700 dark:text-teal-300">8.5 Jam</strong>
                </div>
              </div>

              {/* Layer 2: Kedalaman */}
              <div className="space-y-2 pt-4 md:pt-0 md:pl-6">
                <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                  <span className="w-2 h-2 rounded-full bg-teal-500" />
                  <span className="font-bold uppercase tracking-wider text-[10px]">Lapisan 2: Kedalaman</span>
                </div>
                <h3 className="font-extrabold text-sm text-[var(--ocean)]">Analisis Persona & Radar AI</h3>
                <p className="text-[var(--ink-muted)] leading-relaxed">
                  K-Means & Random Forest membedah mengapa kamu scrolling: apakah karena FOMO, insomnia kasur, atau kelelahan kerja.
                </p>
                <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 font-semibold flex items-center justify-between">
                  <span>Late-Night Doomscroller</span>
                  <span className="font-mono text-xs">Skor 44.5</span>
                </div>
              </div>

              {/* Layer 3: Kembali Naik */}
              <div className="space-y-2 pt-4 md:pt-0 md:pl-6">
                <div className="flex items-center gap-2 text-rose-500">
                  <span className="w-2 h-2 rounded-full bg-rose-400" />
                  <span className="font-bold uppercase tracking-wider text-[10px]">Lapisan 3: Kembali Naik</span>
                </div>
                <h3 className="font-extrabold text-sm text-[var(--ocean)]">Pemulihan 7 Hari Realistis</h3>
                <p className="text-[var(--ink-muted)] leading-relaxed">
                  Bukan larangan ekstrem. Dapatkan alternatif kegiatan luring (*offline alternative*) yang realistis bagi pelajar/mahasiswa.
                </p>
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 font-semibold">
                  <span>Hari 1: 30 Menit Jeda Sebelum Tidur</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            2. DEMO PRESETS SECTION (3 Preset < 30 Detik untuk Juri)
        ===================================================== */}
        <section id="demo" className="py-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-[var(--surface-border)]">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase font-bold tracking-wider text-teal-700 dark:text-teal-300">
              Evaluasi Cepat & Mandiri
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ocean)] mt-1.5">
              Pilih Profil Data Demo (&lt; 30 Detik)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-2">
              Jajal langsung inferensi persona digital, radar 4 pilar, dan simulasi skor tanpa harus mengisi form dari nol.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_PRESETS.map((preset) => {
              const isHigh = preset.id.includes('mahasiswa');
              const isModerate = preset.id.includes('pekerja');
              return (
                <div
                  key={preset.id}
                  className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-6 flex flex-col justify-between hover:border-teal-300 dark:hover:border-teal-700 transition shadow-xs group"
                >
                  <div>
                    {/* Header Card */}
                    <div className="flex items-center justify-between mb-3.5">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border ${
                          isHigh
                            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                            : isModerate
                            ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                        }`}
                      >
                        {preset.badge}
                      </span>
                      <span className="text-[11px] font-mono font-medium text-[var(--ink-muted)]">
                        {preset.data.primary_platform}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[var(--ocean)] group-hover:text-[var(--primary)] transition">
                      {preset.name}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)] mt-1.5 leading-relaxed">
                      {preset.subtitle}
                    </p>

                    {/* Metrik Perilaku Utama */}
                    <div className="mt-5 pt-3.5 border-t border-[var(--surface-border)] space-y-2 text-xs">
                      <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                        <span>Layar Harian:</span>
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {preset.data.daily_screen_time_hours} Jam
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                        <span>Media Sosial:</span>
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {preset.data.social_media_hours} Jam
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                        <span>Durasi Tidur:</span>
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {preset.data.sleep_hours} Jam
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                        <span>Late-Night Scrolling:</span>
                        <span className="font-mono font-bold text-[var(--ink)]">
                          Tingkat {preset.data.late_night_scrolling} / 5
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedPreset(preset)}
                    className="mt-6 w-full py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-200 text-xs font-semibold border border-teal-200 dark:border-teal-800 transition flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <span>Uji Profil Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* =====================================================
            3. SHOWCASE 4 PERSONA DIGITAL (K-Means Clustering)
        ===================================================== */}
        <section id="personas" className="py-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-[var(--surface-border)]">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase font-bold tracking-wider text-teal-700 dark:text-teal-300">
              Model Pembelajaran Mesin (K-Means)
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ocean)] mt-1.5">
              Kenali 4 Persona Digital
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-2">
              Berdasarkan 7 parameter perilaku terstandarisasi, DetoxNet mengelompokkan pola hidup digitalmu ke dalam 4 karakter arketipe.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Persona 1 */}
            <div className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-5 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <Moon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--ocean)]">Late-Night Doomscroller</h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Kerap menatap layar di tempat tidur hingga larut malam. Kualitas tidur terganggu dan bangun pagi terasa kurang bugar.
              </p>
              <div className="text-[11px] font-mono text-rose-700 dark:text-rose-300 pt-2 border-t border-[var(--surface-border)]">
                Pemicu: Layar malam &lt; 30 mnt tidur
              </div>
            </div>

            {/* Persona 2 */}
            <div className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-5 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <BellRing className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--ocean)]">Notification Chaser</h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Dorongan refleks memeriksa ponsel setiap ada getaran atau bunyi lonceng. FOMO tinggi memecah konsentrasi belajar.
              </p>
              <div className="text-[11px] font-mono text-amber-700 dark:text-amber-300 pt-2 border-t border-[var(--surface-border)]">
                Pemicu: &gt; 120 notifikasi / hari
              </div>
            </div>

            {/* Persona 3 */}
            <div className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-5 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                <BatteryCharging className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--ocean)]">Digital Overwhelmed</h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Durasi layar tinggi bercampur stres beban tugas atau pekerjaan. Mengalami kelelahan mental digital (*digital fatigue*).
              </p>
              <div className="text-[11px] font-mono text-orange-700 dark:text-orange-300 pt-2 border-t border-[var(--surface-border)]">
                Pemicu: Stres tinggi & layar &gt; 8 jam
              </div>
            </div>

            {/* Persona 4 */}
            <div className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-5 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Anchor className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--ocean)]">Mindful Navigator</h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Penggunaan teknologi terarah, sadar akan batas waktu layar, dan ritme istirahat tetap terjaga dengan seimbang.
              </p>
              <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 pt-2 border-t border-[var(--surface-border)]">
                Pola: Keseimbangan terjaga
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            4. HOW IT WORKS (Alur 4 Langkah Solutif)
        ===================================================== */}
        <section id="how-it-works" className="py-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-[var(--surface-border)]">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase font-bold tracking-wider text-teal-700 dark:text-teal-300">
              Arsitektur Transparan
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ocean)] mt-1.5">
              Bagaimana DetoxNet Bekerja?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-2">
              Dari pengenalan kebiasaan hingga pemulihan bertahap tanpa algoritma kotak hitam.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
            <div className="space-y-2.5 p-5 rounded-2xl bg-[var(--surface)] border border-[var(--surface-border)]">
              <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-xs">1</span>
              <h3 className="font-bold text-sm text-[var(--ocean)]">Asesmen 4 Langkah</h3>
              <p className="text-[var(--ink-muted)] leading-relaxed">
                Evaluasi durasi layar, media sosial, waktu tidur, scrolling malam, FOMO, dan stres dengan validasi ketat.
              </p>
            </div>

            <div className="space-y-2.5 p-5 rounded-2xl bg-[var(--surface)] border border-[var(--surface-border)]">
              <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-xs">2</span>
              <h3 className="font-bold text-sm text-[var(--ocean)]">Pemetaan AI & Skor</h3>
              <p className="text-[var(--ink-muted)] leading-relaxed">
                K-Means memetakan kebiasaanmu ke persona unik, dan Random Forest memprediksi Digital Wellbeing Score (0–100).
              </p>
            </div>

            <div className="space-y-2.5 p-5 rounded-2xl bg-[var(--surface)] border border-[var(--surface-border)]">
              <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-xs">3</span>
              <h3 className="font-bold text-sm text-[var(--ocean)]">What-If Simulator</h3>
              <p className="text-[var(--ink-muted)] leading-relaxed">
                Geser slider interaktif untuk melihat langsung dampak perbaikan waktu tidur atau layar terhadap kenaikan skor.
              </p>
            </div>

            <div className="space-y-2.5 p-5 rounded-2xl bg-[var(--surface)] border border-[var(--surface-border)]">
              <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-xs">4</span>
              <h3 className="font-bold text-sm text-[var(--ocean)]">AI Coach 7 Hari</h3>
              <p className="text-[var(--ink-muted)] leading-relaxed">
                Dapatkan 7 misi harian bertahap dengan alternatif luring (*offline alternative*) dan pelacakan *streak* tanggal lokal.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================
            5. MENGAPA INI PENTING (Statistik Bersumber Ilmiah)
        ===================================================== */}
        <section id="sources" className="py-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-[var(--surface-border)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="flex items-center gap-2 text-rose-500 mb-1.5">
                <HeartPulse className="w-5 h-5" />
                <span className="text-xs uppercase font-bold tracking-wider">Tuntutan Nyata SDG 3</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ocean)]">
                Mengapa Refleksi Ini Penting?
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-md">
              Statistik riil tentang dampak penggunaan gawai berlebih terhadap ritme sirkadian dan kesehatan mental generasi muda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WELLBEING_SOURCES.map((source) => (
              <div
                key={source.id}
                className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-6 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="text-3xl font-extrabold text-teal-700 dark:text-teal-400 font-mono tracking-tight">
                    {source.metric}
                  </div>
                  <p className="text-xs text-[var(--ink)] mt-3 leading-relaxed">
                    {source.description}
                  </p>
                </div>

                <div className="mt-6 pt-3.5 border-t border-[var(--surface-border)] flex items-center justify-between">
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    {source.source_name} ({source.source_year})
                  </span>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 hover:text-teal-700 dark:text-teal-400 p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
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
            6. PRIVACY & ETHICS GUARANTEE BANNER
        ===================================================== */}
        <section className="py-12 px-4 sm:px-6 max-w-6xl mx-auto">
          <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-6 h-6 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-[var(--ocean)]">Privasi Penuh & Tanpa Label Menghakimi</h4>
                <p className="text-[var(--ink-muted)] mt-1 max-w-xl leading-relaxed">
                  DetoxNet tidak menjual data Anda dan tidak melabeli Anda &quot;kecanduan parah&quot;. Seluruh data mode tamu disimpan di perangkat lokal Anda.
                </p>
              </div>
            </div>
            <a
              href="#demo"
              className="px-5 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 transition shrink-0"
            >
              Coba Sekarang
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
