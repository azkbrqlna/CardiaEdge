'use client';

import React, { useState, useEffect } from 'react';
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
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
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
      colorClass: 'text-rose-800 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900',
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
      colorClass: 'text-amber-800 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900',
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
      colorClass: 'text-orange-800 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900',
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
      colorClass: 'text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900',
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

// Screen time narrative slides
const SCREENTIME_SLIDES = [
  {
    id: 'night-scroll',
    tag: '01 / Fenomena Malam',
    title: 'Disrupsi Sirkadian di Tempat Tidur',
    description: 'Paparan spektrum blue-light sebelum tidur menekan pelepasan melatonin, menggeser fase REM, dan menunda kantuk alami hingga 3 jam.',
    imageUrl: 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=1200&q=80',
    alt: 'Seseorang menatap layar smartphone di dalam kegelapan kamar tidur',
    highlightMetric: '42.8% Generasi Muda Mengalami Insomnia Ringan',
  },
  {
    id: 'desk-fatigue',
    tag: '02 / Waktu Layar Kumulatif',
    title: 'Kelelahan Kognitif Multitasking',
    description: 'Denting notifikasi konstan memecah konsentrasi berpikir mendalam menjadi rentetan atensi mikro yang menguras daya tahan mental.',
    imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    alt: 'Mahasiswa bekerja di depan layar laptop dengan beban kerja digital',
    highlightMetric: 'Rata-rata 8.5 Jam Waktu Layar Harian di Indonesia',
  },
  {
    id: 'mindful-reset',
    tag: '03 / Pemulihan Sadar',
    title: 'Seni Merebut Kembali Keheningan',
    description: 'Bukan tentang memusuhi teknologi, melainkan menyusun batasan santun untuk mengembalikan energi batin dan ketenangan tidur malam.',
    imageUrl: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1200&q=80',
    alt: 'Pagi hari yang tenang dengan secangkir kopi hangat dan buku tanpa gawai',
    highlightMetric: 'Rencana 7 Hari Menurunkan Stres hingga 28%',
  },
];

export default function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<DemoPreset | null>(null);
  const [activeArchetypeId, setActiveArchetypeId] = useState<string>('doomscroller');

  // Slider state for screen time visual
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % SCREENTIME_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const activeArchetype =
    ARCHETYPES.find((a) => a.id === activeArchetypeId) || ARCHETYPES[0];

  const currentSlide = SCREENTIME_SLIDES[activeSlideIndex];

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-[#1D4A38] selection:text-white transition-colors overflow-x-hidden">
      <Navbar />

      <main className="flex-1">
        {/* =====================================================
            1. HERO SECTION (Refined Scale & Cinematic Narrative)
        ===================================================== */}
        <section className="relative pt-10 pb-16 md:pt-16 md:pb-24 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          {/* Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            {/* Left Column: Headline & Value Proposition (6 Cols) */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-display font-extrabold uppercase text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] tracking-tight leading-[1.12] text-[var(--ink)]">
                Menyelami <br />
                <span className="font-editorial italic font-normal tracking-tight text-[#1D4A38] dark:text-teal-400 lowercase">
                  kebiasaan layar,
                </span> <br />
                Menemukan <br />
                <span className="font-editorial italic font-normal tracking-tight text-stone-600 dark:text-stone-300 lowercase">
                  kejernihan hidup.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-xl font-normal">
                Gawai mencatat durasi layarmu secara angka tanpa memahami kelelahan batinmu. DetoxNet membedah pola interaksi digital lewat model pembelajaran mesin, memetakan arketipe kebiasaan yang jujur, dan memandumu menata ulang ritme istirahat tanpa rasa bersalah.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a
                  href="#demo"
                  className="px-8 py-3.5 rounded-full bg-[#1D4A38] hover:bg-[#15382B] text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
                >
                  <span>Mulai Evaluasi Mandiri</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href="#demo"
                  className="px-7 py-3.5 rounded-full border hairline-border hover:border-[#1D4A38]/50 bg-[var(--surface)] text-xs font-semibold uppercase tracking-wider text-[var(--ink)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Compass className="w-4 h-4 text-[#1D4A38] dark:text-teal-400" />
                  <span>Uji Skenario Demo (&lt; 30 Detik)</span>
                </a>
              </div>

              {/* Privacy Assurance */}
              <div className="pt-1 flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                <Lock className="w-3.5 h-3.5 text-[#1D4A38] dark:text-teal-400 shrink-0" />
                <span>Privasi Penuh: Data Mode Tamu tersimpan 100% lokal di browsermu tanpa pengiriman ke server.</span>
              </div>
            </div>

            {/* Right Column: Cinematic Screen-Time Visual Gallery (6 Cols) */}
            <div
              className="lg:col-span-6 relative"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="relative h-[420px] sm:h-[480px] w-full rounded-3xl overflow-hidden border hairline-border shadow-md bg-stone-900 group">
                {/* Background Rotating Images */}
                {SCREENTIME_SLIDES.map((slide, index) => (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                      index === activeSlideIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                    }`}
                    style={{ transitionProperty: 'opacity, transform' }}
                  >
                    <img
                      src={slide.imageUrl}
                      alt={slide.alt}
                      className="w-full h-full object-cover brightness-[0.78]"
                    />
                    {/* Atmospheric gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
                  </div>
                ))}

                {/* Top Navigation Bar inside Canvas */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-10">
                  {/* Slide Indicators */}
                  <div className="flex items-center gap-2">
                    {SCREENTIME_SLIDES.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveSlideIndex(i)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          i === activeSlideIndex ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                        }`}
                        aria-label={`Lihat slide ${i + 1}`}
                      />
                    ))}
                  </div>

                  {/* Manual Arrow Controls */}
                  <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/10 text-white">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlideIndex((prev) => (prev === 0 ? SCREENTIME_SLIDES.length - 1 : prev - 1))
                      }
                      className="p-1 rounded-full hover:bg-white/20 transition"
                      aria-label="Slide sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlideIndex((prev) => (prev + 1) % SCREENTIME_SLIDES.length)
                      }
                      className="p-1 rounded-full hover:bg-white/20 transition"
                      aria-label="Slide berikutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Bottom Overlay Card */}
                <div className="absolute bottom-5 left-5 right-5 z-10 bg-stone-900/80 backdrop-blur-md border border-white/15 p-5 rounded-2xl text-white space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono tracking-wider text-emerald-300 uppercase font-semibold">
                      {currentSlide.tag}
                    </span>
                    <span className="text-[10px] font-mono tracking-wider text-stone-400 uppercase">
                      {activeSlideIndex + 1} / {SCREENTIME_SLIDES.length}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-white">
                    {currentSlide.title}
                  </h3>

                  <p className="text-xs text-stone-300 leading-relaxed font-sans">
                    {currentSlide.description}
                  </p>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-stone-400">
                    <span className="font-mono text-emerald-300 font-medium">
                      {currentSlide.highlightMetric}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            2. AUDIT ILMIAH MONOGRAPH (Section "Mengapa Penting")
        ===================================================== */}
        <section id="evidence" className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-mono tracking-wider text-[#1D4A38] dark:text-teal-400 uppercase font-semibold block">
                01 / Audit Ilmiah &amp; Epidemiologi
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[var(--ink)] uppercase tracking-tight leading-tight">
                Data di Balik <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-[#1D4A38] dark:text-teal-400">
                  disrupsi sirkadian.
                </span>
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-base text-[var(--ink-muted)] leading-relaxed">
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
                } flex flex-col justify-between space-y-6 group`}
              >
                <div className="space-y-3">
                  <span className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
                    Temuan Empiris {idx + 1}
                  </span>
                  <div className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight group-hover:text-[#1D4A38] dark:group-hover:text-teal-400 transition-colors">
                    {source.metric}
                  </div>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    {source.description}
                  </p>
                </div>

                <div className="pt-5 border-t hairline-border flex items-center justify-between text-xs text-[var(--ink-muted)]">
                  <span>
                    {source.source_name} ({source.source_year})
                  </span>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded text-[#1D4A38] hover:text-[#15382B] dark:text-teal-400 transition flex items-center gap-1 font-semibold"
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
        <section id="personas" className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b hairline-border">
            <div>
              <span className="text-xs font-mono tracking-wider text-[#1D4A38] dark:text-teal-400 uppercase font-semibold block mb-2">
                02 / Indeks Persona Perilaku
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[var(--ink)] uppercase tracking-tight">
                Empat Arketipe <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-stone-600 dark:text-stone-300">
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
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-start justify-between gap-4 ${
                      isActive
                        ? 'border-[#1D4A38] bg-[#1D4A38]/5 dark:bg-[#1D4A38]/20 shadow-sm'
                        : 'hairline-border bg-[var(--surface)] hover:border-stone-400 dark:hover:border-stone-700'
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
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl border hairline-border bg-[var(--surface)] shadow-md space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b hairline-border">
                <div>
                  <span className="text-xs font-mono text-[#1D4A38] dark:text-teal-400 uppercase tracking-wider block font-semibold">
                    Profil Arketipe {activeArchetype.number}
                  </span>
                  <h3 className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[var(--ink)] mt-1">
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
              <div className="space-y-2">
                <h4 className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider font-semibold">
                  Mekanisme Perilaku &amp; Dampak Kognitif
                </h4>
                <p className="text-sm text-[var(--ink)] leading-relaxed">
                  {activeArchetype.description}
                </p>
              </div>

              {/* Metric Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl border hairline-border bg-[var(--bg)]">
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
              <div className="p-4 rounded-2xl border border-[#1D4A38]/20 bg-[#1D4A38]/5 dark:bg-[#1D4A38]/20 space-y-1.5">
                <div className="flex items-center gap-2 text-[#1D4A38] dark:text-teal-300 font-semibold text-xs">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Pendekatan Pemulihan 7 Hari yang Disarankan</span>
                </div>
                <p className="text-xs text-[var(--ink)] leading-relaxed">
                  {activeArchetype.recoveryFocus}.
                </p>
              </div>

              {/* Footer action */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t hairline-border">
                <span className="text-xs text-[var(--ink-muted)]">
                  Melihat bagaimana model mengevaluasi profil ini?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const preset = DEMO_PRESETS.find((p) => p.id === activeArchetype.presetMatchId) || DEMO_PRESETS[0];
                    setSelectedPreset(preset);
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-[#1D4A38] hover:text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 active:scale-95 shadow-sm"
                >
                  <span>Buka Profil Ini</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            4. KONSOL EVALUASI CEPAT (< 30 DETIK EVALUASI)
        ===================================================== */}
        <section id="demo" className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto border-b hairline-border">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b hairline-border">
            <div>
              <span className="text-xs font-mono tracking-wider text-[#1D4A38] dark:text-teal-400 uppercase font-semibold block mb-2">
                03 / Laboratorium Evaluasi Cepat
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[var(--ink)] uppercase tracking-tight">
                Tiga Skenario <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-[#1D4A38] dark:text-teal-400">
                  pengujian instan.
                </span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
              Disediakan khusus agar pengguna dapat menguji inferensi AI, radar 4 pilar, dan rekomendasi detoks dalam hitungan detik.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {DEMO_PRESETS.map((preset, idx) => (
              <div
                key={preset.id}
                className="p-6 sm:p-7 rounded-3xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-6 hover:border-[#1D4A38]/50 transition-all duration-300 group shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-muted)] pb-3 border-b hairline-border">
                    <span className="font-semibold">SKENARIO 0{idx + 1}</span>
                    <span className="font-bold text-[var(--ink)]">{preset.data.primary_platform}</span>
                  </div>

                  <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)] mt-5 group-hover:text-[#1D4A38] dark:group-hover:text-teal-400 transition-colors">
                    {preset.name}
                  </h3>

                  <p className="text-xs text-[var(--ink-muted)] mt-1.5 leading-relaxed">
                    {preset.subtitle}
                  </p>

                  <div className="mt-6 pt-4 border-t hairline-border text-xs space-y-2">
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
                  className="w-full py-3.5 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-[#1D4A38] hover:text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] shadow-sm"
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
        <section id="manifesto" className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="p-7 sm:p-12 rounded-3xl border hairline-border bg-[var(--surface)] relative overflow-hidden space-y-6 shadow-sm">
            <div className="space-y-3 max-w-3xl">
              <span className="text-xs font-mono tracking-wider text-[#1D4A38] dark:text-teal-400 uppercase font-semibold block">
                04 / Filosofi &amp; Pernyataan Etika
              </span>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl uppercase tracking-tight text-[var(--ink)] leading-tight">
                Bermartabat Digital, <br />
                <span className="font-editorial italic font-normal tracking-normal lowercase text-[#1D4A38] dark:text-teal-400">
                  tanpa rasa bersalah.
                </span>
              </h3>
              <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed font-normal pt-1">
                DetoxNet dibangun dengan keyakinan bahwa teknologi semestinya memperluas potensi manusia, bukan menyandera waktu istirahatnya. Kami menolak pola desain manipulatif (dark patterns), tidak memakai hitungan mundur yang menakutkan, dan tidak melakukan penghakiman saat rencana terhenti sejenak.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t hairline-border">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[#1D4A38] dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Bukan Diagnosis Medis</span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Aplikasi ini adalah cermin refleksi kebiasaan gaya hidup, bukan pengganti konsultasi psikologis klinis.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[#1D4A38] dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kedaulatan Data Lokal</span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Dalam Mode Tamu, seluruh data asesmen tersimpan di memori browser Anda dan tidak pernah disimpan di server kami.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[#1D4A38] dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rencana Realistis Pelajar</span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Rencana aksi 7 hari dirancang fleksibel untuk mahasiswa dan pelajar tanpa tuntutan detoks ekstrem yang tidak masuk akal.
                </p>
              </div>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <ShieldCheck className="w-4 h-4 text-[#1D4A38] dark:text-teal-400 shrink-0" />
                <span>Mendukung gaya hidup digital yang sehat dan berimbang.</span>
              </div>
              <a
                href="#demo"
                className="px-8 py-3.5 rounded-full bg-[#1D4A38] hover:bg-[#15382B] text-white font-display font-bold text-xs uppercase tracking-wider transition-all shrink-0 active:scale-95 shadow-sm text-center"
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
