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
  CheckCircle2,
  ShieldCheck,
  Moon,
  Smartphone,
  Brain,
  HeartPulse,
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
    tagline: 'Sering Main HP Sebelum Tidur & Bikin Susah Terlelap',
    riskBadge: {
      label: 'Risiko Tinggi',
      colorClass: 'text-rose-900 dark:text-rose-400 bg-rose-100/70 dark:bg-rose-950/40 border-rose-300 dark:border-rose-900',
    },
    description:
      'Asyik scrolling video pendek atau media sosial di tempat tidur sampai larut malam. Cahaya terang layar di ruangan gelap membuat mata cepat lelah dan menunda rasa kantuk, sehingga waktu tidur berkurang dan bangun pagi terasa tidak segar.',
    screenTime: '8.5 Jam / hari',
    sleepHours: '4.5 Jam (Kurang Tidur)',
    nightScroll: 'Tinggi (Tingkat 5 dari 5)',
    trigger: 'Menonton video pendek tanpa henti saat rebahan di malam hari',
    recoveryFocus: 'Jauhkan HP dari kasur 30 menit sebelum tidur dan redupkan pencahayaan kamar',
    presetMatchId: 'student-doomscroll',
  },
  {
    id: 'notification-chaser',
    number: '02',
    name: 'Notification Chaser',
    tagline: 'Fokus Mudah Terpecah karena Bolak-Balik Cek Notifikasi',
    riskBadge: {
      label: 'Risiko Sedang',
      colorClass: 'text-amber-900 dark:text-amber-400 bg-amber-100/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900',
    },
    description:
      'Refleks langsung membuka HP setiap kali mendengar denting atau merasakan getaran. Rasa takut ketinggalan kabar atau pesan penting (FOMO) membuat konsentrasi belajar atau bekerja mudah terganggu.',
    screenTime: '6.0 Jam / hari',
    sleepHours: '6.0 Jam',
    nightScroll: 'Sedang (Tingkat 3 dari 5)',
    trigger: 'Khawatir tertinggal obrolan di grup chat atau kabar terbaru di linimasa',
    recoveryFocus: 'Matikan notifikasi yang tidak penting dan buat jadwal khusus untuk membalas pesan',
    presetMatchId: 'creator-fomo',
  },
  {
    id: 'digital-overwhelmed',
    number: '03',
    name: 'Digital Overwhelmed',
    tagline: 'Kelelahan Mental karena Seharian di Depan Layar',
    riskBadge: {
      label: 'Kejenuhan Tinggi',
      colorClass: 'text-orange-900 dark:text-orange-400 bg-orange-100/70 dark:bg-orange-950/40 border-orange-300 dark:border-orange-900',
    },
    description:
      'Menatap layar belasan jam sehari untuk urusan kuliah, kerja daring, sekaligus hiburan. Waktu istirahat dan waktu kerja menjadi campur aduk, menimbulkan rasa lelah pikiran, mata perih, dan kejenuhan yang menumpuk.',
    screenTime: '10.5 Jam / hari',
    sleepHours: '5.0 Jam',
    nightScroll: 'Sedang (Tingkat 4 dari 5)',
    trigger: 'Batas yang kabur antara waktu produktif dan waktu istirahat',
    recoveryFocus: 'Beri jeda istirahat mata tiap 30 menit dan luangkan waktu santai tanpa melihat layar',
    presetMatchId: 'remote-overwhelmed',
  },
  {
    id: 'mindful-navigator',
    number: '04',
    name: 'Mindful Navigator',
    tagline: 'Pola Layar Seimbang & Tahu Waktu Kapan Harus Berhenti',
    riskBadge: {
      label: 'Seimbang',
      colorClass: 'text-emerald-900 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-900',
    },
    description:
      'Menggunakan gadget saat dibutuhkan saja dan punya batasan yang jelas. Waktu istirahat malam dijaga dengan baik tanpa ketergantungan berlebihan pada layar ponsel.',
    screenTime: '3.5 Jam / hari',
    sleepHours: '7.5 Jam (Cukup & Segar)',
    nightScroll: 'Minimal (Tingkat 1 dari 5)',
    trigger: 'Membuka HP hanya dengan tujuan jelas, bukan sekadar pelarian rasa bosan',
    recoveryFocus: 'Pertahankan kebiasaan baik ini dan terus jaga waktu istirahat yang teratur',
    presetMatchId: 'student-doomscroll',
  },
];

// Screen time narrative scenes for full-bleed hero using converted WebP images
const SCREENTIME_SLIDES = [
  {
    id: 'night-scroll',
    tag: 'Kebiasaan Malam',
    title: 'Scrolling HP Sebelum Tidur',
    description: 'Menatap layar terang di tempat tidur bikin mata lelah dan menunda rasa kantuk alami berjam-jam.',
    imageUrl: '/images/screentime/night-scroll.webp',
    alt: 'Seseorang menatap layar smartphone di dalam kegelapan kamar tidur sambil mengucek mata lelah',
    highlightMetric: '42.8% Pengguna Mengalami Susah Tidur',
  },
  {
    id: 'screen-fatigue',
    tag: 'Durasi Layar Seharian',
    title: 'Fokus Terlalu Lama di Layar',
    description: 'Menatap layar tanpa jeda menguras energi dan konsentrasi belajar maupun bekerja.',
    imageUrl: '/images/screentime/screen-fatigue.webp',
    alt: 'Anak dan remaja menatap layar smartphone dengan penuh konsentrasi',
    highlightMetric: 'Rata-rata 8.5 Jam Waktu Layar Harian di Indonesia',
  },
  {
    id: 'couch-scroll',
    tag: 'Waktu Luang & Hiburan',
    title: 'Maraton Nonton & Binge Scrolling',
    description: 'Rebahan santai sambil scrolling sering membuat kita lupa waktu dan menunda istirahat.',
    imageUrl: '/images/screentime/couch-scroll.webp',
    alt: 'Seseorang bersantai di sofa sambil asyik menonton konten di tablet',
    highlightMetric: 'Rencana 7 Hari Membantu Pikiran Lebih Tenang',
  },
];

export default function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<DemoPreset | null>(null);
  const [activeArchetypeId, setActiveArchetypeId] = useState<string>('doomscroller');

  // Slider state for screen time visual
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [scrollY, setScrollY] = useState<number>(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    <div className="flex-1 flex flex-col min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-[#1D4A38] selection:text-white transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* =====================================================
            1. HERO STAGE (Multi-Plane Parallax Scroll)
        ===================================================== */}
        <section
          className="sticky top-0 h-screen min-h-screen w-full z-0 flex flex-col justify-center overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Background Rotating Images: Firmly anchored at top (No downward translation to avoid top gap) */}
          <div className="absolute inset-0 pointer-events-none">
            {SCREENTIME_SLIDES.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === activeSlideIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                  }`}
                style={{ transitionProperty: 'opacity, transform' }}
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.alt}
                  className="w-full h-full object-cover object-center brightness-[0.75] contrast-[1.05]"
                />
              </div>
            ))}
          </div>

          {/* Hero Content Container: Fades gently as bottom section rises (With generous top breathing room below navbar) */}
          <div
            className="max-w-7xl mx-auto w-full px-4 sm:px-8 relative z-10 pt-36 sm:pt-40 md:pt-44 pb-16 md:pb-20 flex flex-col lg:flex-row lg:items-end justify-between gap-10 will-change-transform"
            style={{
              opacity: Math.max(0, 1 - scrollY / 450),
            }}
          >
            {/* Left Column: Monolithic White & Serif Typography with Crisp Text Shadows */}
            <div className="max-w-2xl space-y-6">
              <h1 className="font-display font-extrabold uppercase text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.4rem] tracking-tight leading-[0.98] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]">
                Kenali <br />
                <span className="font-editorial italic font-normal tracking-tight text-emerald-200 lowercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                  kebiasaan layarmu,
                </span> <br />
                Temukan <br />
                <span className="font-editorial italic font-normal tracking-tight text-stone-200 lowercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                  waktu tenangmu.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-white/95 leading-relaxed font-normal pt-1 max-w-xl drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]">
                HP bisa mencatat berapa jam kita menatap layar, tapi tidak tahu seberapa lelah pikiran kita. DetoxNet membantumu melihat kebiasaan digital sehari-hari dan merapikan waktu istirahat secara bertahap, tanpa rasa tertekan.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a
                  href="/assessment"
                  className="px-8 py-3.5 rounded-full bg-white text-stone-950 font-display font-bold text-xs uppercase tracking-wider hover:bg-stone-100 transition-all duration-300 flex items-center justify-center gap-2 shadow-xl active:scale-[0.98]"
                >
                  <span>Cek Kebiasaan Layarmu</span>
                  <ArrowUpRight className="w-4 h-4 text-stone-950" />
                </a>

                <a
                  href="#personas"
                  className="px-7 py-3.5 rounded-full border border-white/50 hover:border-white hover:bg-white/15 text-white font-semibold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 backdrop-blur-md active:scale-[0.98] shadow-md"
                >
                  <Compass className="w-4 h-4 text-white" />
                  <span>Jelajahi Pola Kebiasaan</span>
                </a>
              </div>
            </div>

            {/* Right Column: Floating Scene Switcher Pill & Caption */}
            <div className="hidden lg:flex flex-col items-end gap-3 z-20 pb-4">
              <div className="bg-stone-950/60 backdrop-blur-md border border-white/20 px-5 py-3.5 rounded-2xl text-white text-right space-y-1 shadow-2xl max-w-xs">
                <span className="text-[10px] font-mono tracking-wider text-emerald-300 uppercase block font-semibold">
                  {currentSlide.tag}
                </span>
                <span className="text-xs font-semibold text-white block">
                  {currentSlide.title}
                </span>
                <span className="text-[11px] text-stone-200 block line-clamp-2">
                  {currentSlide.description}
                </span>
              </div>

              {/* Slide Navigation Dots */}
              <div className="flex items-center gap-2">
                {SCREENTIME_SLIDES.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveSlideIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === activeSlideIndex ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                      }`}
                    aria-label={`Pindah ke scene ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            2. SECTION KONTEN BERIKUTNYA (Pure Flat Parallax Transition)
        ===================================================== */}
        <div className="relative z-10 border-t hairline-border">
          {/* =====================================================
              AUDIT ILMIAH MONOGRAPH (Section "Mengapa Penting")
          ===================================================== */}
          <section id="evidence" className="w-full bg-[#DFD1B8] dark:bg-[#13161C] border-b hairline-border transition-colors">
            <div className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
                <div className="lg:col-span-5 space-y-3">
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[var(--ink)] uppercase tracking-tight leading-tight">
                    Fakta Nyata di Balik <br />
                    <span className="font-editorial italic font-normal tracking-normal lowercase text-[#184635] dark:text-teal-400">
                      kebiasaan layar kita.
                    </span>
                  </h2>
                </div>
                <div className="lg:col-span-7">
                  <p className="text-base text-[var(--ink-muted)] leading-relaxed">
                    Bukan sekadar perkiraan. Data ini dirangkum langsung dari hasil survei resmi penggunaan internet dan penelitian kesehatan tidur untuk melihat seberapa besar pengaruh kebiasaan gadget pada pola hidup kita di Indonesia.
                  </p>
                </div>
              </div>

              {/* Three Large Asymmetric Scientific Proofs */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x hairline-border">
                {WELLBEING_SOURCES.map((source, idx) => (
                  <div
                    key={source.id}
                    className={`py-8 md:py-0 ${idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
                      } flex flex-col justify-between space-y-6 group`}
                  >
                    <div className="space-y-3">
                      <div className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight group-hover:text-[#184635] dark:group-hover:text-teal-400 transition-colors">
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
                        className="p-1 rounded text-[#184635] hover:text-[#103326] dark:text-teal-400 transition flex items-center gap-1 font-semibold"
                        aria-label={`Buka sumber ${source.source_name}`}
                      >
                        <span>Tautan</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* =====================================================
              3. INDEKS 4 ARKETIPE PERSONA (Interactive Dossier)
          ===================================================== */}
          <section id="personas" className="w-full bg-[#D4C3A3] dark:bg-[#0E1013] border-b hairline-border transition-colors">
            <div className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b hairline-border">
                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[var(--ink)] uppercase tracking-tight">
                    Empat Tipe Pola <br />
                    <span className="font-editorial italic font-normal tracking-normal lowercase text-stone-700 dark:text-stone-300">
                      penggunaan layar.
                    </span>
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
                  Kecerdasan buatan (AI) memetakan kebiasaanmu ke dalam 4 pola umum, agar kamu lebih mudah memahami gaya hidup digitalmu tanpa merasa dihakimi.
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
                        className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-start justify-between gap-4 ${isActive
                            ? 'border-[#184635] bg-[#184635]/10 dark:bg-[#184635]/25 shadow-sm'
                            : 'hairline-border bg-[var(--surface)] hover:border-stone-500 dark:hover:border-stone-700'
                          }`}
                      >
                        <div className="space-y-1">
                          <h3 className="font-display font-bold text-base text-[var(--ink)]">
                            {archetype.name}
                          </h3>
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
                      <h3 className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[var(--ink)]">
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
                      Pola Perilaku &amp; Dampak yang Dirasakan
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
                        Main HP Malam
                      </span>
                      <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
                        {activeArchetype.nightScroll}
                      </span>
                    </div>
                  </div>

                  {/* Recovery Pathway (Clean without sparkles) */}
                  <div className="p-4 rounded-2xl border border-[#BAA789] bg-[#E5D7C0] dark:bg-[#161B22] space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#184635] dark:text-teal-400">
                      Langkah Pemulihan yang Disarankan
                    </div>
                    <p className="text-xs text-[var(--ink)] leading-relaxed">
                      {activeArchetype.recoveryFocus}.
                    </p>
                  </div>

                  {/* Footer action */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t hairline-border">
                    <span className="text-xs text-[var(--ink-muted)]">
                      Ingin melihat bagaimana AI menganalisis tipe kebiasaan ini?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const preset = DEMO_PRESETS.find((p) => p.id === activeArchetype.presetMatchId) || DEMO_PRESETS[0];
                        setSelectedPreset(preset);
                      }}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-[#184635] hover:text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 active:scale-95 shadow-sm"
                    >
                      <span>Lihat Contoh Ini</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================================
              4. EMPAT PILAR KESEJAHTERAAN DIGITAL (Informative Knowledge)
          ===================================================== */}
          <section id="pillars" className="w-full bg-[#C8B693] dark:bg-[#151921] border-b hairline-border transition-colors">
            <div className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b hairline-border">
                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[var(--ink)] uppercase tracking-tight">
                    Empat Hal Penting <br />
                    <span className="font-editorial italic font-normal tracking-normal lowercase text-[#184635] dark:text-teal-400">
                      untuk kenyamanan layarmu.
                    </span>
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-md leading-relaxed font-normal">
                  Bukan cuma menghitung jam layar, kami membantumu merapikan 4 kebiasaan sehari-hari ini agar tidur lebih nyenyak dan pikiran lebih segar.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                {/* Pilar 1: Kesehatan Tidur */}
                <div className="p-6 sm:p-7 rounded-3xl border hairline-border bg-[var(--surface)] space-y-4 shadow-sm hover:border-[#184635]/60 transition-all">
                  <div className="flex items-center justify-between pb-3 border-b hairline-border">
                    <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-400 uppercase tracking-wider">
                      Tidur Nyenyak
                    </span>
                    <Moon className="w-4 h-4 text-[#184635] dark:text-teal-400" />
                  </div>
                  <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                    Tidur Cukup &amp; Tidak Begadang
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    Main HP di kasur sebelum tidur bikin mata melek dan susah mengantuk. Akibatnya, jam tidur berkurang dan pas bangun pagi badan terasa lemas serta kurang bertenaga.
                  </p>
                  <div className="pt-3 border-t hairline-border text-xs text-[var(--ink)] space-y-1">
                    <span className="font-semibold block text-[#184635] dark:text-teal-400">Tips Simpel:</span>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Letakkan HP agak jauh dari kasur 30 menit sebelum tidur, dan redupkan lampu kamar agar tubuh cepat terlelap santai.
                    </p>
                  </div>
                </div>

                {/* Pilar 2: Kendali Waktu Layar */}
                <div className="p-6 sm:p-7 rounded-3xl border hairline-border bg-[var(--surface)] space-y-4 shadow-sm hover:border-[#184635]/60 transition-all">
                  <div className="flex items-center justify-between pb-3 border-b hairline-border">
                    <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-400 uppercase tracking-wider">
                      Kesehatan Mata
                    </span>
                    <Smartphone className="w-4 h-4 text-[#184635] dark:text-teal-400" />
                  </div>
                  <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                    Mata Segar &amp; Tidak Cepat Lelah
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    Terlalu lama menatap layar membuat kita jarang berkedip. Mata jadi cepat perih, kering, dan kepala pusing karena otot mata bekerja terlalu keras tanpa istirahat.
                  </p>
                  <div className="pt-3 border-t hairline-border text-xs text-[var(--ink)] space-y-1">
                    <span className="font-semibold block text-[#184635] dark:text-teal-400">Tips Simpel:</span>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Terapkan jeda 20-20-20: setiap 20 menit menatap layar, istirahatkan mata dengan melihat benda jauh selama 20 detik.
                    </p>
                  </div>
                </div>

                {/* Pilar 3: Stabilitas Fokus */}
                <div className="p-6 sm:p-7 rounded-3xl border hairline-border bg-[var(--surface)] space-y-4 shadow-sm hover:border-[#184635]/60 transition-all">
                  <div className="flex items-center justify-between pb-3 border-b hairline-border">
                    <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-400 uppercase tracking-wider">
                      Fokus Belajar &amp; Kerja
                    </span>
                    <Brain className="w-4 h-4 text-[#184635] dark:text-teal-400" />
                  </div>
                  <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                    Konsentrasi Terjaga &amp; Tidak Mudah Buyar
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    Setiap kali ada bunyi denting atau getaran notifikasi, fokus kita langsung pecah. Saat perhatian teralihkan ke HP, butuh waktu lama bagi otak untuk bisa konsentrasi kembali.
                  </p>
                  <div className="pt-3 border-t hairline-border text-xs text-[var(--ink)] space-y-1">
                    <span className="font-semibold block text-[#184635] dark:text-teal-400">Tips Simpel:</span>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Matikan notifikasi yang kurang penting, dan jadwalkan waktu khusus (misal saat istirahat siang) untuk mengecek dan membalas chat.
                    </p>
                  </div>
                </div>

                {/* Pilar 4: Ketenangan Pikiran */}
                <div className="p-6 sm:p-7 rounded-3xl border hairline-border bg-[var(--surface)] space-y-4 shadow-sm hover:border-[#184635]/60 transition-all">
                  <div className="flex items-center justify-between pb-3 border-b hairline-border">
                    <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-400 uppercase tracking-wider">
                      Pikiran Tenang
                    </span>
                    <HeartPulse className="w-4 h-4 text-[#184635] dark:text-teal-400" />
                  </div>
                  <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                    Bebas Stres &amp; Tidak Khawatir Ketinggalan Info
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    Terus-menerus scrolling media sosial sering membuat kita cemas, membandingkan diri dengan orang lain, dan pikiran jadi capek sendiri tanpa disadari.
                  </p>
                  <div className="pt-3 border-t hairline-border text-xs text-[var(--ink)] space-y-1">
                    <span className="font-semibold block text-[#184635] dark:text-teal-400">Tips Simpel:</span>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Bisukan akun yang bikin gelisah, kurangi buka berita heboh sebelum tidur, dan luangkan waktu santai jalan-jalan atau kumpul bersama teman tanpa sibuk buka HP.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================================
              5. MANIFESTO & PRINSIP ETIKA DETOXNET
          ===================================================== */}
          <section id="manifesto" className="w-full bg-[#D4C3A3] dark:bg-[#0E1013] transition-colors">
            <div className="py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto">
              <div className="p-7 sm:p-12 rounded-3xl border hairline-border bg-[var(--surface)] relative overflow-hidden space-y-6 shadow-sm">
                <div className="space-y-3 max-w-3xl">
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl uppercase tracking-tight text-[var(--ink)] leading-tight">
                    Gunakan Gadget Lebih Bijak, <br />
                    <span className="font-editorial italic font-normal tracking-normal lowercase text-[#184635] dark:text-teal-400">
                      tanpa rasa tertekan.
                    </span>
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed font-normal pt-1">
                    DetoxNet dibuat agar teknologi menjadi alat bantu yang menunjang hidup, bukan sumber stres yang menyita waktu tidurmu. Kami tidak menakut-nakuti, tidak memakai timer yang bikin panik, dan tidak menyalahkanmu jika target detoks terlewat.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t hairline-border">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#184635] dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Bukan Vonis Dokter/Medis</span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      Aplikasi ini adalah cermin untuk mengenali kebiasaan sehari-hari, bukan vonis medis atau pengganti konsultasi dokter/psikolog.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#184635] dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Data Tetap di Tanganmu</span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      Pada Mode Tamu, seluruh data asesmen tetap ada di browsermu sendiri dan tidak pernah kami simpan di server.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#184635] dark:text-teal-400 font-bold text-xs uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Langkah Nyata &amp; Masuk Akal</span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      Rencana detoks 7 hari dirancang santai dan bertahap untuk mahasiswa maupun pekerja, tanpa larangan ekstrem.
                    </p>
                  </div>
                </div>

                <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <ShieldCheck className="w-4 h-4 text-[#184635] dark:text-teal-400 shrink-0" />
                    <span>Mendukung gaya hidup seimbang antara dunia digital dan dunia nyata.</span>
                  </div>
                  <a
                    href="/assessment"
                    className="px-8 py-3.5 rounded-full bg-[#184635] hover:bg-[#103326] text-white font-display font-bold text-xs uppercase tracking-wider transition-all shrink-0 active:scale-95 shadow-sm text-center"
                  >
                    Mulai Kenali Kebiasaanmu
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Footer berada di dalam lembaran tirai */}
          <Footer />
        </div>
      </main>

      {/* Modal Evaluasi Skenario Demo */}
      <DemoModal preset={selectedPreset} onClose={() => setSelectedPreset(null)} />
    </div>
  );
}
