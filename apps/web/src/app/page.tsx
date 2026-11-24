'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { DemoModal } from '@/components/ui/DemoModal';
import { DEMO_PRESETS, DemoPreset } from '@/data/demoPresets';
import { WELLBEING_SOURCES } from '@/data/sources';
import {
  ArrowUpRight,
  Compass,
  ExternalLink,
  Lock,
  Moon,
  Sun,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface ArchetypeDetail {
  id: string;
  number: string;
  name: string;
  tagline: string;
  riskBadge: { label: string; colorClass: string };
  description: string;
  screenTime: string;
  sleepHours: string;
  nightScroll: string;
  trigger: string;
  recoveryFocus: string;
  presetMatchId: string;
}

const ARCHETYPES: ArchetypeDetail[] = [
  {
    id: 'doomscroller',
    number: '01',
    name: 'Late-Night Doomscroller',
    tagline: 'Disrupsi Sirkadian & Paparan Blue-Light Larut Malam',
    riskBadge: {
      label: 'Risiko Tinggi',
      colorClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900',
    },
    description:
      'Terjebak dalam guliran video pendek tanpa henti setelah berbaring di tempat tidur. Paparan cahaya layar dalam kegelapan menekan sekresi melatonin secara drastis, menunda kantuk biologis, dan memotong fase pemulihan otak saat tidur nyenyak.',
    screenTime: '8.5 Jam / hari',
    sleepHours: '4.5 Jam (Defisit Kritis)',
    nightScroll: 'Tinggi (Tingkat 5 dari 5)',
    trigger: 'Algoritma rekomendasi tanpa batas di penghujung hari kerja',
    recoveryFocus: 'Zona bebas layar 30 menit sebelum tidur dan memindahkan pengisi daya dari ranjang',
    presetMatchId: 'student-doomscroll',
  },
  {
    id: 'notification-chaser',
    number: '02',
    name: 'Notification Chaser',
    tagline: 'Atensi Terfragmentasi & Keterikatan Respons Cepat',
    riskBadge: {
      label: 'Risiko Sedang',
      colorClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900',
    },
    description:
      'Refleks memeriksa layar berulang kali setiap mendengar denting atau getaran ponsel. Dorongan Fear of Missing Out (FOMO) yang intens memecah alur berpikir menjadi penggalan atensi mikro yang menguras energi kognitif tanpa terasa.',
    screenTime: '6.0 Jam / hari',
    sleepHours: '6.0 Jam',
    nightScroll: 'Sedang (Tingkat 3 dari 5)',
    trigger: 'Kekhawatiran tertinggal obrolan grup atau pembaruan linimasa',
    recoveryFocus: 'Menjadwalkan pemeriksaan pesan hanya pada jendela waktu tertentu dalam sehari',
    presetMatchId: 'creator-fomo',
  },
  {
    id: 'digital-overwhelmed',
    number: '03',
    name: 'Digital Overwhelmed',
    tagline: 'Beban Kognitif Tinggi & Kejenuhan Layar Kumulatif',
    riskBadge: {
      label: 'Kejenuhan Tinggi',
      colorClass: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900',
    },
    description:
      'Menghabiskan belasan jam menatap layar karena tumpukan tugas kuliah, koordinasi daring, dan pelarian digital sekaligus. Menghasilkan kelelahan mental konstan yang mengikis konsentrasi dan stamina emosional sepanjang hari.',
    screenTime: '10.5 Jam / hari',
    sleepHours: '5.0 Jam',
    nightScroll: 'Sedang (Tingkat 4 dari 5)',
    trigger: 'Batas yang kabur antara waktu produktif dan waktu istirahat digital',
    recoveryFocus: 'Pemberian batas tegas antara layar kerja dan jeda fisik luar ruang',
    presetMatchId: 'remote-overwhelmed',
  },
  {
    id: 'mindful-navigator',
    number: '04',
    name: 'Mindful Navigator',
    tagline: 'Keseimbangan Sadar & Batas Digital yang Terjaga',
    riskBadge: {
      label: 'Seimbang',
      colorClass: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900',
    },
    description:
      'Menggunakan teknologi sebagai alat pendukung kehidupan, bukan pengambil alih perhatian. Menetapkan batasan layar harian yang tegas dan menjaga waktu istirahat malam secara disiplin tanpa kompromi.',
    screenTime: '3.5 Jam / hari',
    sleepHours: '7.5 Jam (Optimal)',
    nightScroll: 'Minimal (Tingkat 1 dari 5)',
    trigger: 'Kesadaran penuh atas tujuan membuka gawai sebelum menyentuh layar',
    recoveryFocus: 'Mempertahankan konsistensi ritme hidup dan berbagi inspirasi ketenangan',
    presetMatchId: 'student-doomscroll',
  },
];

export default function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<DemoPreset | null>(null);
  const [activeArchetypeId, setActiveArchetypeId] = useState<string>('doomscroller');
  const [simulatedHour, setSimulatedHour] = useState<number>(23); // Default late night (23:00)

  const activeArchetype =
    ARCHETYPES.find((a) => a.id === activeArchetypeId) || ARCHETYPES[0];

  // Calculate circadian state from simulated hour
  const getCircadianInfo = (hour: number) => {
    if (hour >= 6 && hour < 18) {
      return {
        zone: 'Zona Siang (Aktivitas Sadar)',
        state: 'Optimal untuk belajar dan bekerja fokus',
        melatonin: 'Tersupresi secara alami oleh cahaya matahari',
        color: 'text-amber-500',
      };
    } else if (hour >= 18 && hour < 22) {
      return {
        zone: 'Zona Petang (Penurunan Ritme)',
        state: 'Tubuh mulai bersiap menurunkan suhu inti',
        melatonin: 'Produksi melatonin bertahap dimulai',
        color: 'text-teal-600 dark:text-teal-400',
      };
    } else {
      return {
        zone: 'Zona Rawan Sirkadian (Larut Malam)',
        state: 'Paparan layar menghambat fase kantuk biologis',
        melatonin: 'Terganggu hingga 3 jam akibat spektrum blue-light',
        color: 'text-rose-500',
      };
    }
  };

  const circadian = getCircadianInfo(simulatedHour);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-teal-500 selection:text-black transition-colors overflow-x-hidden">
      <Navbar />

      <main className="flex-1">
        {/* =====================================================
            1. HERO SECTION (Editorial Monumental Typography)
        ===================================================== */}
        <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          {/* Subtle Ambient Depth Radial */}
          <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[350px] bg-teal-500/8 dark:bg-teal-400/5 blur-[120px] rounded-full pointer-events-none -z-10" />

          {/* Editorial Masthead */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-8 mb-12 border-b hairline-border text-xs text-[var(--ink-muted)]">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-teal-600 dark:text-teal-400" />
              <span className="font-medium tracking-wide">Komparator Kebiasaan &amp; Pendamping Detoks Berbasis AI</span>
            </div>
            <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider">
              <span>Techcomfest 2027</span>
              <span>Sub-Tema 3: Gaya Hidup Pintar</span>
            </div>
          </div>

          {/* Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
            {/* Left Column: Headline (7 Cols) */}
            <div className="lg:col-span-7 space-y-8">
              <h1 className="font-display font-extrabold uppercase text-4xl sm:text-5xl md:text-6xl lg:text-[4.2rem] xl:text-[4.8rem] tracking-tight leading-[0.96] text-[var(--ink)]">
                Menyelami <br />
                <span className="font-editorial italic font-normal tracking-tight text-teal-600 dark:text-teal-400 lowercase">
                  kebiasaan layar,
                </span> <br />
                Menemukan <br />
                <span className="font-editorial italic font-normal tracking-tight text-slate-500 dark:text-slate-400 lowercase">
                  kejernihan hidup.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-xl font-normal pt-1">
                Gawai mencatat durasi layarmu secara angka tanpa memahami kelelahan batinmu. DetoxNet membedah pola interaksi digital lewat model pembelajaran mesin, memetakan arketipe kebiasaan yang jujur, dan memandumu menata ulang ritme istirahat tanpa rasa bersalah.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a
                  href="#demo"
                  className="px-8 py-4 rounded-full bg-teal-600 hover:bg-teal-500 text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-teal-600/20 active:scale-[0.98]"
                >
                  <span>Mulai Evaluasi Mandiri</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href="#demo"
                  className="px-7 py-4 rounded-full border hairline-border hover:border-teal-500/60 bg-[var(--surface)] text-xs font-semibold uppercase tracking-wider text-[var(--ink)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Uji Preset Demo (&lt; 30 Detik)</span>
                </a>
              </div>

              {/* Ethical Privacy Guarantee */}
              <div className="pt-2 flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                <Lock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>Privasi Penuh: Data Mode Tamu tersimpan 100% lokal di browsermu tanpa pengiriman ke server.</span>
              </div>
            </div>

            {/* Right Column: Interactive Circadian Clock & Digital Noise Visual (5 Cols) */}
            <div className="lg:col-span-5 relative lg:pt-2">
              <div className="p-6 sm:p-8 rounded-3xl border hairline-border bg-[var(--surface)] shadow-xl space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b hairline-border pb-4">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400 block font-semibold">
                      Laboratorium Sirkadian Interaktif
                    </span>
                    <h3 className="font-display font-bold text-lg text-[var(--ink)] mt-0.5">
                      Pukul {simulatedHour.toString().padStart(2, '0')}:00 WIB
                    </h3>
                  </div>
                  <div className="p-2.5 rounded-full bg-[var(--bg)] border hairline-border">
                    {simulatedHour >= 6 && simulatedHour < 18 ? (
                      <Sun className="w-5 h-5 text-amber-500" />
                    ) : (
                      <Moon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    )}
                  </div>
                </div>

                {/* 24-Hour Slider Control */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-[var(--ink-muted)]">
                    <span>Pagi (06:00)</span>
                    <span className="font-semibold text-[var(--ink)]">Geser Jam: {simulatedHour}:00</span>
                    <span>Tengah Malam (00:00)</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="23"
                    step="1"
                    value={simulatedHour}
                    onChange={(e) => setSimulatedHour(parseInt(e.target.value, 10))}
                    className="w-full accent-teal-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-800 rounded-lg"
                    aria-label="Simulasi jam penggunaan layar"
                  />
                </div>

                {/* Circadian Analysis Card */}
                <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ink)]">{circadian.zone}</span>
                    <span className={`text-xs font-mono font-bold ${circadian.color}`}>
                      {simulatedHour >= 22 || simulatedHour < 5 ? 'PERHATIAN' : 'NORMAL'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {circadian.state}. {circadian.melatonin}.
                  </p>
                </div>

                {/* Impact Matrix */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-xl border hairline-border bg-[var(--surface)]">
                    <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
                      Beban Kognitif
                    </span>
                    <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
                      {simulatedHour >= 22 || simulatedHour < 4 ? 'Tertahan Tinggi' : 'Terkontrol'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl border hairline-border bg-[var(--surface)]">
                    <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
                      Model Deteksi
                    </span>
                    <span className="font-display font-bold text-sm text-teal-600 dark:text-teal-400 mt-0.5 block">
                      K-Means + RF
                    </span>
                  </div>
                </div>

                {/* Bottom guidance */}
                <div className="pt-2 border-t hairline-border text-[11px] text-[var(--ink-muted)] leading-relaxed">
                  DetoxNet menganalisis kombinasi waktu layar harian, durasi tidur, dan intensitas gulir malam hari untuk merancang rencana detoks personal.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            2. AUDIT ILMIAH MONOGRAPH (Section "Mengapa Penting")
        ===================================================== */}
        <section id="evidence" className="py-20 md:py-32 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-mono tracking-wider text-teal-600 dark:text-teal-400 uppercase font-semibold block">
                01 / Audit Ilmiah &amp; Epidemiologi
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--ink)] uppercase tracking-tight leading-tight">
                Data di Balik <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-teal-600 dark:text-teal-400">
                  disrupsi sirkadian.
                </span>
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
                Kami tidak menggunakan angka hiperbolik rekaan. Seluruh metrik diverifikasi langsung dari laporan survei telekomunikasi nasional serta publikasi penelitian kesehatan tidur terakreditasi untuk menggambarkan realitas beban digital di Indonesia.
              </p>
            </div>
          </div>

          {/* Three Large Asymmetric Scientific Proofs */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x hairline-border">
            {WELLBEING_SOURCES.map((source, idx) => (
              <div
                key={source.id}
                className={`py-8 md:py-0 ${
                  idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
                } flex flex-col justify-between space-y-8 group`}
              >
                <div className="space-y-4">
                  <span className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
                    Temuan Empiris {idx + 1}
                  </span>
                  <div className="font-display font-extrabold text-5xl sm:text-6xl text-[var(--ink)] tracking-tight group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {source.metric}
                  </div>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    {source.description}
                  </p>
                </div>

                <div className="pt-6 border-t hairline-border flex items-center justify-between text-xs text-[var(--ink-muted)]">
                  <span>
                    {source.source_name} ({source.source_year})
                  </span>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded text-teal-600 hover:text-teal-400 transition flex items-center gap-1 font-semibold"
                    aria-label={`Buka sumber ${source.source_name}`}
                  >
                    <span>Tautan</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================
            3. INDEKS 4 ARKETIPE PERSONA (Interactive Dossier)
        ===================================================== */}
        <section id="personas" className="py-20 md:py-32 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 mb-12 border-b hairline-border">
            <div>
              <span className="text-xs font-mono tracking-wider text-teal-600 dark:text-teal-400 uppercase font-semibold block mb-2">
                02 / Indeks Persona Perilaku
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--ink)] uppercase tracking-tight">
                Empat Arketipe <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-slate-500 dark:text-slate-400">
                  kebiasaan digital.
                </span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
              Algoritma K-Means mengelompokkan pola kebiasaan ke dalam centroid terstandarisasi z-score, menilai kebiasaan murni secara objektif dan bebas prasangka.
            </p>
          </div>

          {/* Interactive Dossier Layout: Selector Left, Rich Card Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Archetype Selector Column (5 Cols) */}
            <div className="lg:col-span-5 space-y-3">
              {ARCHETYPES.map((archetype) => {
                const isActive = archetype.id === activeArchetypeId;
                return (
                  <button
                    key={archetype.id}
                    type="button"
                    onClick={() => setActiveArchetypeId(archetype.id)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-start justify-between gap-4 ${
                      isActive
                        ? 'border-teal-600 bg-teal-500/5 dark:bg-teal-950/20 shadow-md'
                        : 'hairline-border bg-[var(--surface)] hover:border-slate-400 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[var(--ink-muted)] font-semibold">
                          {archetype.number}.
                        </span>
                        <h3 className="font-display font-bold text-base text-[var(--ink)]">
                          {archetype.name}
                        </h3>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-1">
                        {archetype.tagline}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border shrink-0 ${archetype.riskBadge.colorClass}`}
                    >
                      {archetype.riskBadge.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Archetype Detailed Dossier Card (7 Cols) */}
            <div className="lg:col-span-7 p-8 rounded-3xl border hairline-border bg-[var(--surface)] shadow-xl space-y-8">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b hairline-border">
                <div>
                  <span className="text-xs font-mono text-teal-600 dark:text-teal-400 uppercase tracking-wider block font-semibold">
                    Profil Arketipe {activeArchetype.number}
                  </span>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-[var(--ink)] mt-1">
                    {activeArchetype.name}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] mt-1 font-medium">
                    {activeArchetype.tagline}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold uppercase px-3 py-1 rounded-full border self-start sm:self-auto ${activeArchetype.riskBadge.colorClass}`}
                >
                  {activeArchetype.riskBadge.label}
                </span>
              </div>

              {/* Psychological Narrative */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider font-semibold">
                  Mekanisme Perilaku &amp; Dampak Kognitif
                </h4>
                <p className="text-sm text-[var(--ink)] leading-relaxed">
                  {activeArchetype.description}
                </p>
              </div>

              {/* Metric Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-2xl border hairline-border bg-[var(--bg)]">
                <div>
                  <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
                    Waktu Layar
                  </span>
                  <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
                    {activeArchetype.screenTime}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
                    Durasi Tidur
                  </span>
                  <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
                    {activeArchetype.sleepHours}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
                    Gulir Larut Malam
                  </span>
                  <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
                    {activeArchetype.nightScroll}
                  </span>
                </div>
              </div>

              {/* Recovery Pathway */}
              <div className="p-5 rounded-2xl border border-teal-500/20 bg-teal-500/5 dark:bg-teal-950/20 space-y-2">
                <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300 font-semibold text-xs">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Pendekatan Pemulihan 7 Hari yang Disarankan</span>
                </div>
                <p className="text-xs text-[var(--ink)] leading-relaxed">
                  {activeArchetype.recoveryFocus}.
                </p>
              </div>

              {/* Footer action */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t hairline-border">
                <span className="text-xs text-[var(--ink-muted)]">
                  Ingin melihat bagaimana model mengevaluasi profil ini?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const preset = DEMO_PRESETS.find((p) => p.id === activeArchetype.presetMatchId) || DEMO_PRESETS[0];
                    setSelectedPreset(preset);
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-teal-600 hover:text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 active:scale-95 shadow"
                >
                  <span>Buka Telemetri Profil Ini</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            4. KONSOL EVALUASI CEPAT (< 30 DETIK JURI EVALUASI)
        ===================================================== */}
        <section id="demo" className="py-20 md:py-32 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 mb-12 border-b hairline-border">
            <div>
              <span className="text-xs font-mono tracking-wider text-teal-600 dark:text-teal-400 uppercase font-semibold block mb-2">
                03 / Laboratorium Evaluasi Cepat
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--ink)] uppercase tracking-tight">
                Tiga Skenario <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-teal-600 dark:text-teal-400">
                  pengujian instan.
                </span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
              Disediakan khusus agar dewan juri dan pengunjung dapat menguji seluruh inferensi AI, radar 4 pilar, dan rekomendasi detoks dalam hitungan detik.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {DEMO_PRESETS.map((preset, idx) => (
              <div
                key={preset.id}
                className="p-8 rounded-3xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-8 hover:border-teal-500/60 transition-all duration-300 group shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-muted)] pb-4 border-b hairline-border">
                    <span className="font-semibold">SKENARIO // 0{idx + 1}</span>
                    <span className="font-bold text-[var(--ink)]">{preset.data.primary_platform}</span>
                  </div>

                  <h3 className="font-display font-bold text-2xl uppercase tracking-tight text-[var(--ink)] mt-6 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {preset.name}
                  </h3>

                  <p className="text-xs text-[var(--ink-muted)] mt-2 leading-relaxed">
                    {preset.subtitle}
                  </p>

                  <div className="mt-8 pt-4 border-t hairline-border text-xs space-y-2.5">
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>Waktu Layar Harian</span>
                      <span className="font-bold font-mono text-[var(--ink)]">
                        {preset.data.daily_screen_time_hours} Jam
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>Durasi Tidur</span>
                      <span className="font-bold font-mono text-[var(--ink)]">{preset.data.sleep_hours} Jam</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>Gulir Larut Malam</span>
                      <span className="font-bold font-mono text-[var(--ink)]">
                        {preset.data.late_night_scrolling} / 5
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--ink-muted)]">
                      <span>Notifikasi Harian</span>
                      <span className="font-bold font-mono text-[var(--ink)]">
                        {preset.data.notifications_per_day} / hari
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPreset(preset)}
                  className="w-full py-4 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-teal-600 hover:text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] shadow"
                >
                  <span>Jalankan Evaluasi AI</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================
            5. MANIFESTO & PRINSIP ETIKA DETOXNET
        ===================================================== */}
        <section id="manifesto" className="py-20 md:py-32 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="p-8 sm:p-14 rounded-3xl border hairline-border bg-[var(--surface)] relative overflow-hidden space-y-8">
            <div className="space-y-4 max-w-3xl">
              <span className="text-xs font-mono tracking-wider text-teal-600 dark:text-teal-400 uppercase font-semibold block">
                04 / Filosofi &amp; Pernyataan Etika
              </span>
              <h3 className="font-display font-extrabold text-3xl sm:text-5xl uppercase tracking-tight text-[var(--ink)] leading-tight">
                Bermartabat Digital, <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-teal-600 dark:text-teal-400">
                  tanpa rasa bersalah.
                </span>
              </h3>
              <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed font-normal pt-2">
                DetoxNet dibangun dengan keyakinan bahwa teknologi semestinya memperluas potensi manusia, bukan menyandera waktu istirahatnya. Kami menolak pola desain manipulatif (dark patterns), tidak memakai hitungan mundur yang menakutkan, dan tidak melakukan penghakiman saat rencana terhenti sejenak.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t hairline-border">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Bukan Diagnosis Medis</span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Aplikasi ini adalah cermin refleksi kebiasaan gaya hidup, bukan pengganti konsultasi psikologis klinis.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kedaulatan Data Lokal</span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Dalam Mode Tamu, seluruh data asesmen tersimpan di memori browser Anda dan tidak pernah disimpan di server kami.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rencana Realistis Pelajar</span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Rencana aksi 7 hari dirancang fleksibel untuk mahasiswa dan pelajar tanpa tuntutan detoks ekstrem yang tidak masuk akal.
                </p>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>Selaras dengan sasaran SDG 3 (Kesehatan yang Baik dan Kesejahteraan).</span>
              </div>
              <a
                href="#demo"
                className="px-8 py-4 rounded-full bg-teal-600 hover:bg-teal-500 text-white font-display font-bold text-xs uppercase tracking-wider transition-all shrink-0 active:scale-95 shadow text-center"
              >
                Mulai Refleksi Sekarang
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Modal Evaluasi Skenario Demo */}
      <DemoModal preset={selectedPreset} onClose={() => setSelectedPreset(null)} />

      <Footer />
    </div>
  );
}
