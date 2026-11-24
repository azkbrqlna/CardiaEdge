'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TornPaperDivider } from '@/components/ui/TornPaperDivider';
import { WELLBEING_SOURCES } from '@/data/sources';
import {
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
    id: 'child-tablet',
    tag: 'Kebiasaan Layar Sejak Dini',
    title: 'Menatap Layar Tablet Seharian',
    description: 'Paparan gawai sejak dini tanpa jeda istirahat membuat mata lelah dan membatasi gerak aktif di dunia nyata.',
    imageUrl: '/images/screentime/child-tablet.webp',
    alt: 'Anak kecil sedang fokus memainkan tablet di atas meja',
    highlightMetric: 'Rata-rata 7.7 Jam Waktu Layar Harian di Indonesia',
  },
  {
    id: 'cafe-scroll',
    tag: 'Refleks di Waktu Luang',
    title: 'Scrolling di Sela Waktu Santai',
    description: 'Membuka media sosial saat jeda istirahat atau minum kopi sering membuat kita larut dan lupa waktu.',
    imageUrl: '/images/screentime/cafe-scroll.webp',
    alt: 'Seseorang menyentuh layar smartphone di samping cangkir kopi',
    highlightMetric: '1 dari 7 Remaja Mengalami Beban Layar Berlebih',
  },
  {
    id: 'phone-social',
    tag: 'Distraksi Belajar & Kerja',
    title: 'Notifikasi yang Memecah Konsentrasi',
    description: 'Denting pesan dan linimasa tanpa henti membuat perhatian kita mudah buyar dari tugas yang sedang dikerjakan.',
    imageUrl: '/images/screentime/phone-social.webp',
    alt: 'Seseorang memegang smartphone di atas meja belajar dengan buku catatan',
    highlightMetric: '48% Mengalami Gangguan Kualitas Tidur',
  },
];

export default function HomePage() {
  const [activeArchetypeId, setActiveArchetypeId] = useState<string>('doomscroller');

  // Slider state for screen time visual
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const heroContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (heroContentRef.current) {
            const currentY = window.scrollY;
            if (currentY <= 550) {
              heroContentRef.current.style.opacity = String(Math.max(0, 1 - currentY / 450));
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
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

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-[#1D4A38] selection:text-white transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* =====================================================
            1. HERO STAGE (Multi-Plane Parallax Scroll)
        ===================================================== */}
        <section
          className="sticky top-0 min-h-screen w-full z-0 flex flex-col justify-center overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Background Rotating Images */}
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

          {/* Hero Content Container: Balanced optical centering with generous bottom breathing room */}
          <div
            ref={heroContentRef}
            className="max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-12 relative z-10 my-auto pt-24 sm:pt-28 pb-28 sm:pb-36 lg:pb-40 flex flex-col justify-center will-change-transform"
          >
            {/* Monolithic Typography & Single Clear CTA */}
            <div className="max-w-2xl space-y-4 sm:space-y-5">
              <h1 className="font-display font-extrabold uppercase text-3xl sm:text-4xl md:text-[2.6rem] lg:text-[3.2rem] xl:text-[3.6rem] tracking-tight leading-[1.02] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]">
                Kenali <br />
                <span className="font-editorial italic font-normal tracking-tight text-emerald-200 lowercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                  kebiasaan layarmu,
                </span> <br />
                Temukan <br />
                <span className="font-editorial italic font-normal tracking-tight text-stone-200 lowercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                  waktu tenangmu.
                </span>
              </h1>

              <p className="text-sm sm:text-base md:text-[1.05rem] text-white/95 leading-relaxed font-normal max-w-xl drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]">
                HP bisa mencatat berapa jam kita menatap layar, tapi tidak tahu seberapa lelah pikiran kita. DetoxNet membantumu melihat kebiasaan digital sehari-hari dan merapikan waktu istirahat secara bertahap, tanpa rasa tertekan.
              </p>

              {/* Single Clear Primary Action */}
              <div className="pt-2 sm:pt-3">
                <a
                  href="/assessment"
                  className="inline-flex px-8 py-3.5 sm:px-9 sm:py-4 rounded-full bg-white text-stone-950 font-display font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-stone-100 transition-all duration-300 shadow-xl active:scale-[0.98]"
                >
                  <span>Cek Kebiasaan Layarmu</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            2. SECTION KONTEN BERTIRAI DENGAN PEMISAH SOBEKAN KERTAS & GRADASI
        ===================================================== */}
          <div className="relative z-10 -mt-14 sm:-mt-20 md:-mt-24 lg:-mt-[105px]">
            {/* Sobekan kertas pembuka tirai dari Hero ke Section 1 (peeking scroll cue) */}
            <TornPaperDivider
              variant="variant1"
              fillColor="#F5EFE3"
              darkFillColor="#1E3328"
              heightClass="h-14 sm:h-20 md:h-24 lg:h-[105px]"
            />

            {/* =====================================================
              1. FAKTA & DATA ILMIAH (Krem Paling Terang / Dark: Hijau Army Tua)
          ===================================================== */}
            <section id="evidence" className="w-full bg-[#F5EFE3] dark:bg-[#1E3328] transition-colors relative z-10">
              <div className="py-16 md:py-24 px-6 sm:px-10 lg:px-12 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
                  <div className="lg:col-span-5 space-y-3">
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[#241D17] dark:text-white uppercase tracking-tight leading-tight">
                      Fakta Nyata di Balik <br />
                      <span className="font-editorial italic font-normal tracking-normal lowercase text-[#184635] dark:text-teal-300">
                        kebiasaan layar kita.
                      </span>
                    </h2>
                  </div>
                  <div className="lg:col-span-7">
                    <p className="text-base text-[#574738] dark:text-stone-200 leading-relaxed">
                      Bukan sekadar perkiraan. Data ini dirangkum langsung dari hasil survei resmi penggunaan internet dan penelitian kesehatan tidur untuk melihat seberapa besar pengaruh kebiasaan gadget pada pola hidup kita di Indonesia.
                    </p>
                  </div>
                </div>

                {/* Three Large Asymmetric Scientific Proofs */}
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DAC8B0] dark:divide-[#2E4F3E]">
                  {WELLBEING_SOURCES.map((source, idx) => (
                    <div
                      key={source.id}
                      className={`py-8 md:py-0 ${idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
                        } flex flex-col justify-between space-y-6 group`}
                    >
                      <div className="space-y-3">
                        <div className="font-display font-extrabold text-4xl sm:text-5xl text-[#241D17] dark:text-white tracking-tight group-hover:text-[#184635] dark:group-hover:text-teal-300 transition-colors">
                          {source.metric}
                        </div>
                        <p className="text-sm text-[#241D17] dark:text-stone-200 leading-relaxed">
                          {source.description}
                        </p>
                      </div>

                      <div className="pt-5 border-t border-[#DAC8B0] dark:border-[#2E4F3E] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-[#574738] dark:text-[#A7C4B5]">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#735F4C] dark:text-[#8BA698]">
                          Sumber Resmi:
                        </span>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium underline decoration-stone-400 dark:decoration-[#47735D] underline-offset-4 hover:text-[#184635] dark:hover:text-teal-300 transition-colors"
                          title={`Buka rujukan resmi ${source.source_name}`}
                        >
                          {source.source_name} ({source.source_year})
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Sobekan kertas pembatas Section 1 -> Section 2 */}
            <TornPaperDivider
              variant="variant2"
              topFillColor="#F5EFE3"
              fillColor="#E5D6BD"
              darkTopFillColor="#1E3328"
              darkFillColor="#16271F"
            />

            {/* =====================================================
              2. INDEKS 4 ARKETIPE PERSONA (Krem Menengah / Dark: Hijau Army Gelap)
          ===================================================== */}
            <section id="personas" className="w-full bg-[#E5D6BD] dark:bg-[#16271F] transition-colors relative z-10">
              <div className="py-16 md:py-24 px-6 sm:px-10 lg:px-12 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-[#C9B697] dark:border-[#274033]">
                  <div>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[#241D17] dark:text-white uppercase tracking-tight">
                      Empat Tipe Pola <br />
                      <span className="font-editorial italic font-normal tracking-normal lowercase text-[#574738] dark:text-stone-300">
                        penggunaan layar.
                      </span>
                    </h2>
                  </div>
                  <p className="text-sm sm:text-base text-[#574738] dark:text-stone-300 max-w-md leading-relaxed font-normal">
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
                            ? 'border-[#184635] bg-[#184635]/12 dark:border-teal-400 dark:bg-[#224234] shadow-sm'
                            : 'border-[#C9B697] bg-[#F2E7D3] dark:border-[#274033] dark:bg-[#1B2F25] hover:border-[#184635]/50 dark:hover:border-[#385B4B]'
                            }`}
                        >
                          <div className="space-y-1">
                            <h3 className="font-display font-bold text-base text-[#241D17] dark:text-white">
                              {archetype.name}
                            </h3>
                            <p className="text-xs text-[#574738] dark:text-stone-400 line-clamp-1">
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
                  <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl border border-[#C9B697] dark:border-[#274033] bg-[#F2E7D3] dark:bg-[#1B2F25] shadow-md space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#C9B697] dark:border-[#274033]">
                      <div>
                        <h3 className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[#241D17] dark:text-white">
                          {activeArchetype.name}
                        </h3>
                        <p className="text-xs text-[#574738] dark:text-stone-400 mt-1 font-medium">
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
                      <h4 className="text-xs font-mono text-[#735F4C] dark:text-stone-400 uppercase tracking-wider font-semibold">
                        Pola Perilaku &amp; Dampak yang Dirasakan
                      </h4>
                      <p className="text-sm text-[#241D17] dark:text-stone-200 leading-relaxed">
                        {activeArchetype.description}
                      </p>
                    </div>

                    {/* Metric Breakdown Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl border border-[#C9B697] dark:border-[#274033] bg-[#E5D6BD]/70 dark:bg-[#121F18]">
                      <div>
                        <span className="text-[10px] font-mono text-[#735F4C] dark:text-stone-400 uppercase tracking-wider block">
                          Waktu Layar
                        </span>
                        <span className="font-display font-bold text-sm text-[#241D17] dark:text-white mt-0.5 block">
                          {activeArchetype.screenTime}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-[#735F4C] dark:text-stone-400 uppercase tracking-wider block">
                          Durasi Tidur
                        </span>
                        <span className="font-display font-bold text-sm text-[#241D17] dark:text-white mt-0.5 block">
                          {activeArchetype.sleepHours}
                        </span>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-[10px] font-mono text-[#735F4C] dark:text-stone-400 uppercase tracking-wider block">
                          Main HP Malam
                        </span>
                        <span className="font-display font-bold text-sm text-[#241D17] dark:text-white mt-0.5 block">
                          {activeArchetype.nightScroll}
                        </span>
                      </div>
                    </div>

                    {/* Recovery Pathway */}
                    <div className="p-4 rounded-2xl border border-[#BEA987] bg-[#DCCAA9] dark:border-[#274033] dark:bg-[#121F18] space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#184635] dark:text-teal-300">
                        Langkah Pemulihan yang Disarankan
                      </div>
                      <p className="text-xs text-[#241D17] dark:text-stone-200 leading-relaxed font-medium">
                        {activeArchetype.recoveryFocus}.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Sobekan kertas pembatas Section 2 -> Section 3 */}
            <TornPaperDivider
              variant="variant3"
              topFillColor="#E5D6BD"
              fillColor="#C4A983"
              darkTopFillColor="#16271F"
              darkFillColor="#101D17"
            />

            {/* =====================================================
              3. EMPAT PILAR KESEIMBANGAN (Krem Tua / Dark: Hijau Army Sangat Gelap)
          ===================================================== */}
            <section id="pillars" className="w-full bg-[#C4A983] dark:bg-[#101D17] transition-colors relative z-10">
              <div className="py-16 md:py-24 px-6 sm:px-10 lg:px-12 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-[#B0926B] dark:border-[#1E3328]">
                  <div>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[#1C140E] dark:text-white uppercase tracking-tight">
                      Empat Hal Penting <br />
                      <span className="font-editorial italic font-normal tracking-normal lowercase text-[#184635] dark:text-teal-300">
                        untuk kenyamanan layarmu.
                      </span>
                    </h2>
                  </div>
                  <p className="text-sm sm:text-base text-[#473323] dark:text-stone-300 max-w-md leading-relaxed font-normal">
                    Bukan cuma menghitung jam layar, kami membantumu merapikan 4 kebiasaan sehari-hari ini agar tidur lebih nyenyak dan pikiran lebih segar.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  {/* Pilar 1: Kesehatan Tidur */}
                  <div className="p-6 sm:p-7 rounded-3xl border border-[#B0926B] dark:border-[#1E3328] bg-[#D7BE98] dark:bg-[#16261F] space-y-4 shadow-sm hover:border-[#184635] dark:hover:border-teal-400/50 transition-all">
                    <div className="flex items-center justify-between pb-3 border-b border-[#B0926B] dark:border-[#1E3328]">
                      <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-300 uppercase tracking-wider">
                        Tidur Nyenyak
                      </span>
                      <Moon className="w-4 h-4 text-[#184635] dark:text-teal-300" />
                    </div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[#1C140E] dark:text-white">
                      Tidur Cukup &amp; Tidak Begadang
                    </h3>
                    <p className="text-xs text-[#382619] dark:text-stone-300 leading-relaxed">
                      Main HP di kasur sebelum tidur bikin mata melek dan susah mengantuk. Akibatnya, jam tidur berkurang dan pas bangun pagi badan terasa lemas serta kurang bertenaga.
                    </p>
                    <div className="pt-3 border-t border-[#B0926B] dark:border-[#1E3328] text-xs space-y-1">
                      <span className="font-semibold block text-[#184635] dark:text-teal-300">Tips Simpel:</span>
                      <p className="text-[11px] text-[#473323] dark:text-stone-300">
                        Letakkan HP agak jauh dari kasur 30 menit sebelum tidur, dan redupkan lampu kamar agar tubuh cepat terlelap santai.
                      </p>
                    </div>
                  </div>

                  {/* Pilar 2: Kendali Waktu Layar */}
                  <div className="p-6 sm:p-7 rounded-3xl border border-[#B0926B] dark:border-[#1E3328] bg-[#D7BE98] dark:bg-[#16261F] space-y-4 shadow-sm hover:border-[#184635] dark:hover:border-teal-400/50 transition-all">
                    <div className="flex items-center justify-between pb-3 border-b border-[#B0926B] dark:border-[#1E3328]">
                      <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-300 uppercase tracking-wider">
                        Kesehatan Mata
                      </span>
                      <Smartphone className="w-4 h-4 text-[#184635] dark:text-teal-300" />
                    </div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[#1C140E] dark:text-white">
                      Mata Segar &amp; Tidak Cepat Lelah
                    </h3>
                    <p className="text-xs text-[#382619] dark:text-stone-300 leading-relaxed">
                      Terlalu lama menatap layar membuat kita jarang berkedip. Mata jadi cepat perih, kering, dan kepala pusing karena otot mata bekerja terlalu keras tanpa istirahat.
                    </p>
                    <div className="pt-3 border-t border-[#B0926B] dark:border-[#1E3328] text-xs space-y-1">
                      <span className="font-semibold block text-[#184635] dark:text-teal-300">Tips Simpel:</span>
                      <p className="text-[11px] text-[#473323] dark:text-stone-300">
                        Terapkan jeda 20-20-20: setiap 20 menit menatap layar, istirahatkan mata dengan melihat benda jauh selama 20 detik.
                      </p>
                    </div>
                  </div>

                  {/* Pilar 3: Stabilitas Fokus */}
                  <div className="p-6 sm:p-7 rounded-3xl border border-[#B0926B] dark:border-[#1E3328] bg-[#D7BE98] dark:bg-[#16261F] space-y-4 shadow-sm hover:border-[#184635] dark:hover:border-teal-400/50 transition-all">
                    <div className="flex items-center justify-between pb-3 border-b border-[#B0926B] dark:border-[#1E3328]">
                      <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-300 uppercase tracking-wider">
                        Fokus Belajar &amp; Kerja
                      </span>
                      <Brain className="w-4 h-4 text-[#184635] dark:text-teal-300" />
                    </div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[#1C140E] dark:text-white">
                      Konsentrasi Terjaga &amp; Tidak Mudah Buyar
                    </h3>
                    <p className="text-xs text-[#382619] dark:text-stone-300 leading-relaxed">
                      Setiap kali ada bunyi denting atau getaran notifikasi, fokus kita langsung pecah. Saat perhatian teralihkan ke HP, butuh waktu lama bagi otak untuk bisa konsentrasi kembali.
                    </p>
                    <div className="pt-3 border-t border-[#B0926B] dark:border-[#1E3328] text-xs space-y-1">
                      <span className="font-semibold block text-[#184635] dark:text-teal-300">Tips Simpel:</span>
                      <p className="text-[11px] text-[#473323] dark:text-stone-300">
                        Matikan notifikasi yang kurang penting, dan jadwalkan waktu khusus (misal saat istirahat siang) untuk mengecek dan membalas chat.
                      </p>
                    </div>
                  </div>

                  {/* Pilar 4: Ketenangan Pikiran */}
                  <div className="p-6 sm:p-7 rounded-3xl border border-[#B0926B] dark:border-[#1E3328] bg-[#D7BE98] dark:bg-[#16261F] space-y-4 shadow-sm hover:border-[#184635] dark:hover:border-teal-400/50 transition-all">
                    <div className="flex items-center justify-between pb-3 border-b border-[#B0926B] dark:border-[#1E3328]">
                      <span className="font-mono font-semibold text-[11px] text-[#184635] dark:text-teal-300 uppercase tracking-wider">
                        Pikiran Tenang
                      </span>
                      <HeartPulse className="w-4 h-4 text-[#184635] dark:text-teal-300" />
                    </div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-tight text-[#1C140E] dark:text-white">
                      Bebas Stres &amp; Tidak Khawatir Ketinggalan Info
                    </h3>
                    <p className="text-xs text-[#382619] dark:text-stone-300 leading-relaxed">
                      Terus-menerus scrolling media sosial sering membuat kita cemas, membandingkan diri dengan orang lain, dan pikiran jadi capek sendiri tanpa disadari.
                    </p>
                    <div className="pt-3 border-t border-[#B0926B] dark:border-[#1E3328] text-xs space-y-1">
                      <span className="font-semibold block text-[#184635] dark:text-teal-300">Tips Simpel:</span>
                      <p className="text-[11px] text-[#473323] dark:text-stone-300">
                        Bisukan akun yang bikin gelisah, kurangi buka berita heboh sebelum tidur, dan luangkan waktu santai jalan-jalan atau kumpul bersama teman tanpa sibuk buka HP.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Sobekan kertas pembatas Section 3 -> Section 4 */}
            <TornPaperDivider
              variant="variant4"
              topFillColor="#C4A983"
              fillColor="#5C3F2B"
              darkTopFillColor="#101D17"
              darkFillColor="#0B130F"
            />

            {/* =====================================================
              4. MANIFESTO & PRINSIP ETIKA (Cokelat Tua / Dark: Deep Midnight Moss)
          ===================================================== */}
            <section id="manifesto" className="w-full bg-[#5C3F2B] dark:bg-[#0B130F] text-[#F7F2EB] transition-colors relative z-10">
              <div className="py-16 md:py-24 px-6 sm:px-10 lg:px-12 max-w-7xl mx-auto">
                <div className="p-7 sm:p-12 rounded-3xl border border-[#735037] dark:border-[#192A21] bg-[#48301F] dark:bg-[#111A15] relative overflow-hidden space-y-6 shadow-md">
                  <div className="space-y-3 max-w-3xl">
                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl uppercase tracking-tight text-[#F7F2EB] dark:text-white leading-tight">
                      Gunakan Gadget Lebih Bijak, <br />
                      <span className="font-editorial italic font-normal tracking-normal lowercase text-emerald-300 dark:text-teal-300">
                        tanpa rasa tertekan.
                      </span>
                    </h3>
                    <p className="text-sm sm:text-base text-[#DAC7B4] dark:text-stone-300 leading-relaxed font-normal pt-1">
                      DetoxNet dibuat agar teknologi menjadi alat bantu yang menunjang hidup, bukan sumber stres yang menyita waktu tidurmu. Kami tidak menakut-nakuti, tidak memakai timer yang bikin panik, dan tidak menyalahkanmu jika target detoks terlewat.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t border-[#735037] dark:border-[#192A21]">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-emerald-300 dark:text-teal-300 font-bold text-xs uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Bukan Vonis Medis</span>
                      </div>
                      <p className="text-xs text-[#DAC7B4] dark:text-stone-400 leading-relaxed">
                        Aplikasi ini adalah cermin untuk mengenali kebiasaan sehari-hari, bukan diagnosis medis atau pengganti konsultasi dokter/psikolog.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-emerald-300 dark:text-teal-300 font-bold text-xs uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Data Tetap di Tanganmu</span>
                      </div>
                      <p className="text-xs text-[#DAC7B4] dark:text-stone-400 leading-relaxed">
                        Pada Mode Tamu, seluruh data asesmen tetap ada di browsermu sendiri dan tidak pernah kami simpan di server.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-emerald-300 dark:text-teal-300 font-bold text-xs uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Langkah Nyata &amp; Masuk Akal</span>
                      </div>
                      <p className="text-xs text-[#DAC7B4] dark:text-stone-400 leading-relaxed">
                        Rencana detoks 7 hari dirancang santai dan bertahap untuk mahasiswa maupun pekerja, tanpa larangan ekstrem.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-[#DAC7B4] dark:text-stone-400">
                      <ShieldCheck className="w-4 h-4 text-emerald-300 dark:text-teal-300 shrink-0" />
                      <span>Mendukung gaya hidup seimbang antara dunia digital dan dunia nyata.</span>
                    </div>
                    <a
                      href="/assessment"
                      className="px-8 py-3.5 rounded-full bg-[#F7F2EB] hover:bg-white text-[#382213] dark:bg-teal-400 dark:text-stone-950 dark:hover:bg-teal-300 font-display font-bold text-xs uppercase tracking-wider transition-all shrink-0 active:scale-95 shadow-md text-center"
                    >
                      Mulai Kenali Kebiasaanmu
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* Sobekan kertas pembatas Section 4 -> Footer */}
            <TornPaperDivider
              variant="variant1"
              topFillColor="#5C3F2B"
              fillColor="#2A1B12"
              darkTopFillColor="#0B130F"
              darkFillColor="#060907"
            />

            {/* Footer berada di dalam lembaran tirai paling bawah */}
            <Footer />
          </div>
      </main>
    </div>
  );
}
