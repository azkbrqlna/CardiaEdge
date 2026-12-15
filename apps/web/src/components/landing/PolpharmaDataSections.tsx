'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  CalendarCheck,
  Camera,
  ChevronLeft,
  ChevronRight,
  Wind,
} from 'lucide-react';
import { CARDIA_SOURCES } from '@/data/sources';
import { PHOTO_CREDITS } from '@/data/photoCredits';
import { useSession } from '@/lib/useSession';
import { CoralFourDots, Eyebrow, HairlineRule, MoreCircleBadge, NumberBadge } from './PolpharmaMotifs';

const LIFECYCLE_PHASES = [
  {
    code: '1.1',
    title: 'Kunci ROI Dahi & Pipi',
    desc: 'MediaPipe Face Landmarker mendeteksi 468 titik wajah secara lokal pada 30 fps untuk mengambil rata-rata kanal RGB kulit.',
  },
  {
    code: '1.2',
    title: 'Algoritma POS & Filter Bandpass',
    desc: 'Proyeksi Plane-Orthogonal-to-Skin (POS) dan filter 0.7–3.5 Hz mengekstrak gelombang nadi meski ada gerakan ringan.',
  },
  {
    code: '1.3',
    title: 'Ekstraksi BPM, HRV & SQI',
    desc: 'Menghitung Heart Rate (BPM), RMSSD, SDNN, pNN50, rasio LF/HF, serta Signal Quality Index (0–100%).',
  },
  {
    code: '2.1',
    title: 'Klastering Profil Otonom',
    desc: 'Model K-Means memetakan kondisi saraf otonom ke salah satu dari 4 arketipe klinis-kebugaran.',
  },
  {
    code: '2.2',
    title: 'Prediksi Autonomic Stress Score',
    desc: 'Random Forest Regressor menilai skor stres 0–100 beserta persentase keseimbangan Simpatetik vs Parasimpatetik.',
  },
  {
    code: '3.1',
    title: 'Protokol Napas & Rencana 7 Hari',
    desc: 'Menghasilkan aksi seketika 3–5 menit (Cyclic Sighing / 4-7-8) dan rencana pemulihan harian di Studio Napas.',
  },
] as const;

const PROFILE_ROWS = [
  {
    code: 'P-01',
    name: 'Rest-and-Digest Balanced',
    signature: 'RMSSD >= 50 ms · LF/HF ~0.8',
    status: 'Rileks',
    dotColor: '#0FA8A3',
  },
  {
    code: 'P-02',
    name: 'Stimulated & Tense',
    signature: 'RMSSD 30–40 ms · Kafein / Kerja',
    status: 'Beban Adaptif',
    dotColor: '#D97706',
  },
  {
    code: 'P-03',
    name: 'Exhausted & Depleted',
    signature: 'SDNN < 35 ms · Tidur < 5.5 jam',
    status: 'Waspada',
    dotColor: '#EA580C',
  },
  {
    code: 'P-04',
    name: 'Fight-or-Flight Overload',
    signature: 'RMSSD < 25 ms · LF/HF >= 3.0',
    status: 'Perlu Perhatian',
    dotColor: '#FF5A52',
  },
] as const;

const MODULE_CARDS = [
  {
    date: '01 · MODUL INTI',
    title: 'PulseCam rPPG Scanner 20 Detik',
    meta: '30 fps · 3 ROI · SQI real-time',
    href: '/scan',
    variant: 'light' as const,
    icon: Camera,
  },
  {
    date: '02 · ANALITIK',
    title: 'Dashboard Biometrik & What-If Simulator',
    meta: 'Radar 4 sumbu · Tren 14 scan',
    href: '/dashboard',
    variant: 'dark' as const,
    icon: Activity,
  },
  {
    date: '03 · PEMULIHAN',
    title: 'AI Recovery Coach & Protokol 7 Hari',
    meta: 'Aksi 3–5 mnt · Check-in harian',
    href: '/recovery',
    variant: 'light' as const,
    icon: CalendarCheck,
  },
  {
    date: '04 · BIOFEEDBACK',
    title: 'Studio Napas (Cyclic Sighing, Box, 4-7-8 & Coherent 5-5)',
    meta: 'Panduan 60fps · Pantau nadi live',
    href: '/breathe',
    variant: 'dark' as const,
    icon: Wind,
  },
] as const;

export function PolpharmaDataSections() {
  const { status } = useSession();
  const isAuthenticated = status === 'authenticated';
  const ctaCirclesRef = useRef<HTMLDivElement>(null);
  const footerPhotoRef = useRef<HTMLDivElement>(null);

  // Draggable carousel state (no snap, momentum + arrow navigation)
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0, moved: false });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      if (window.innerWidth < 768) return;

      if (ctaCirclesRef.current) {
        const rect = ctaCirclesRef.current.getBoundingClientRect();
        const offset = rect.top - vh * 0.5;
        ctaCirclesRef.current.style.transform = `translate3d(0, ${(offset * -0.12).toFixed(1)}px, 0)`;
      }

      if (footerPhotoRef.current) {
        const rect = footerPhotoRef.current.getBoundingClientRect();
        const offset = rect.top - vh;
        footerPhotoRef.current.style.transform = `translate3d(0, ${(offset * -0.14).toFixed(1)}px, 0) scale(1.1)`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const track = trackRef.current;
    if (!track) return;
    setIsDragging(true);
    dragState.current = { startX: e.clientX, scrollLeft: track.scrollLeft, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !isDragging || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx * 1.15;
  };

  const stopDrag = () => setIsDragging(false);

  const scrollCarousel = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.min(540, Math.max(300, track.clientWidth * 0.65));
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <>
      {/* 9. Sticky Lifecycle ("Alur Pemindaian") */}
      <section
        id="alur"
        data-nav-theme="light"
        className="scroll-mt-16 sm:scroll-mt-20 bg-[#F2F8F7] dark:bg-[#13171D] text-[#153D3A] dark:text-[#F4F4F5] py-16 sm:py-28 lg:py-36 px-4 sm:px-10"
      >
        <div className="max-w-[1680px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4 sm:space-y-5">
            <Eyebrow>Alur Pemindaian</Eyebrow>
            <h2
              className="font-editorial font-normal leading-[1.08] sm:leading-[1.06] tracking-[-0.02em] text-[#153D3A] dark:text-[#F4F4F5]"
              style={{ fontSize: 'clamp(1.75rem, 4.2vw, 3.8rem)' }}
            >
              Dari tangkapan kamera hingga rencana pemulihan.
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#46605D] dark:text-[#A1A1AA] leading-[1.55] max-w-md">
              Seluruh tahapan dirancang modular agar akurat, transparan, dan mudah dijelaskan secara ilmiah.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            {LIFECYCLE_PHASES.map((phase) => (
              <div key={phase.code} className="space-y-3 sm:space-y-4 pb-3 sm:pb-4">
                <HairlineRule />
                <div className="flex items-start gap-3.5 sm:gap-5 pt-1 sm:pt-2">
                  <NumberBadge value={phase.code} />
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="font-sans font-semibold text-base sm:text-lg text-[#153D3A] dark:text-[#F4F4F5]">
                      {phase.title}
                    </h3>
                    <p className="font-sans text-sm sm:text-[15px] text-[#46605D] dark:text-[#A1A1AA] leading-relaxed">
                      {phase.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Data Table Section ("Profil Otonom") */}
      <section
        id="profil-otonom"
        data-nav-theme="light"
        className="scroll-mt-16 sm:scroll-mt-20 bg-[#E6F1EF] dark:bg-[#0E1013] text-[#153D3A] dark:text-[#F4F4F5] py-16 sm:py-28 lg:py-36 px-4 sm:px-10"
      >
        <div className="max-w-[1680px] mx-auto space-y-8 sm:space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-6">
            <div className="space-y-3 sm:space-y-4">
              <Eyebrow>Profil Otonom</Eyebrow>
              <h2
                className="font-editorial font-normal leading-[1.08] sm:leading-[1.06] tracking-[-0.02em] text-[#153D3A] dark:text-[#F4F4F5]"
                style={{ fontSize: 'clamp(1.75rem, 4vw, 3.6rem)' }}
              >
                Klasifikasi Kondisi Saraf Otonom
              </h2>
            </div>
            <MoreCircleBadge href="/scan" label="Mulai scan 20 detik" />
          </div>

          {/* Mobile Stacked Cards (tanpa horizontal scroll di layar kecil) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {PROFILE_ROWS.map((row) => (
              <div
                key={row.code}
                className="rounded-2xl border border-[#153D3A]/12 dark:border-white/10 bg-[#F7FBFA] dark:bg-[#13171D] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#46605D] dark:text-[#A1A1AA]">
                    {row.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#153D3A] dark:text-[#F4F4F5]">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: row.dotColor }}
                      aria-hidden="true"
                    />
                    <span>{row.status}</span>
                  </span>
                </div>
                <div className="font-semibold text-base text-[#153D3A] dark:text-[#F4F4F5]">
                  {row.name}
                </div>
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#153D3A]/10 dark:border-white/10">
                  <span className="font-mono text-xs text-[#46605D] dark:text-[#A1A1AA]">
                    {row.signature}
                  </span>
                  <Link
                    href="/scan"
                    className="min-h-[44px] px-3 -mr-2 inline-flex items-center gap-2 text-xs font-semibold text-[#153D3A] hover:text-[#0D6E68] dark:text-[#F4F4F5] dark:hover:text-[#5EEAD4] shrink-0"
                  >
                    <CoralFourDots />
                    <span>Coba</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse font-sans text-[15px]">
              <thead>
                <tr className="bg-[#F4F9F8] dark:bg-white/[0.06] text-[#153D3A] dark:text-[#F4F4F5] text-xs uppercase tracking-[0.08em]">
                  <th className="py-4 px-5 font-medium rounded-tl-xl">Kode</th>
                  <th className="py-4 px-5 font-medium">Profil Otonom</th>
                  <th className="py-4 px-5 font-medium">Karakteristik HRV</th>
                  <th className="py-4 px-5 font-medium">Tingkat Stres</th>
                  <th className="py-4 px-5 font-medium rounded-tr-xl text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#153D3A]/12 dark:divide-white/10">
                {PROFILE_ROWS.map((row) => (
                  <tr
                    key={row.code}
                    className="hover:bg-[#153D3A]/[0.04] dark:hover:bg-white/[0.04] transition-colors"
                  >
                    <td className="py-5 px-5 font-mono text-xs text-[#46605D] dark:text-[#A1A1AA]">
                      {row.code}
                    </td>
                    <td className="py-5 px-5 font-semibold text-[#153D3A] dark:text-[#F4F4F5]">
                      {row.name}
                    </td>
                    <td className="py-5 px-5 text-[#46605D] dark:text-[#A1A1AA]">{row.signature}</td>
                    <td className="py-5 px-5">
                      <span className="inline-flex items-center gap-2 text-[#153D3A] dark:text-[#F4F4F5]">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: row.dotColor }}
                          aria-hidden="true"
                        />
                        <span>{row.status}</span>
                      </span>
                    </td>
                    <td className="py-5 px-5 text-right">
                      <Link
                        href="/scan"
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#153D3A] hover:text-[#0D6E68] dark:text-[#F4F4F5] dark:hover:text-[#5EEAD4]"
                      >
                        <CoralFourDots />
                        <span>Coba</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 11. Draggable Card Carousel (Palet lembut harmonis di Light Mode & Obsidian di Dark Mode) */}
      <section
        data-nav-theme="light"
        className="bg-[#F2F8F7] dark:bg-[#13171D] text-[#153D3A] dark:text-[#F4F4F5] py-16 sm:py-28 lg:py-36 overflow-hidden"
      >
        <div className="max-w-[1680px] mx-auto px-4 sm:px-10 mb-7 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-6">
          <div className="space-y-3 sm:space-y-4">
            <Eyebrow>Jelajahi Modul</Eyebrow>
            <h2
              className="font-editorial font-normal leading-[1.08] sm:leading-[1.06] tracking-[-0.02em] text-[#153D3A] dark:text-[#F4F4F5]"
              style={{ fontSize: 'clamp(1.75rem, 4vw, 3.6rem)' }}
            >
              Ekosistem Terpadu dari Pindai hingga Pemulihan
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#46605D] dark:text-[#A1A1AA]">
              Geser atau gunakan tombol panah untuk melihat seluruh modul.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Geser modul ke kiri"
              className="h-11 w-11 rounded-full border border-[#153D3A]/18 dark:border-white/15 inline-flex items-center justify-center text-[#153D3A] dark:text-[#F4F4F5] hover:bg-[#E2EFED] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Geser modul ke kanan"
              className="h-11 w-11 rounded-full border border-[#153D3A]/18 dark:border-white/15 inline-flex items-center justify-center text-[#153D3A] dark:text-[#F4F4F5] hover:bg-[#E2EFED] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDrag}
          onPointerLeave={stopDrag}
          onClickCapture={(e) => {
            if (dragState.current.moved) {
              e.preventDefault();
              e.stopPropagation();
              dragState.current.moved = false;
            }
          }}
          className={`flex gap-4 sm:gap-6 pl-4 sm:pl-10 pr-6 sm:pr-24 overflow-x-auto snap-x snap-mandatory sm:snap-none select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {MODULE_CARDS.map((card) => {
            const isTinted = card.variant === 'dark';
            const CardIcon = card.icon;

            return (
              <div
                key={card.title}
                className={`snap-start shrink-0 w-[82vw] max-w-[320px] sm:max-w-none sm:w-[400px] lg:w-[460px] min-h-[268px] sm:h-[380px] rounded-[18px] p-5 sm:p-9 flex flex-col justify-between gap-6 transition-colors ${
                  isTinted
                    ? 'bg-[#DCECE9] dark:bg-[#0D2A29] text-[#153D3A] dark:text-[#F4F4F5] border border-[#153D3A]/14 dark:border-[#5EEAD4]/20'
                    : 'bg-[#F8FCFB] dark:bg-[#181F26] text-[#153D3A] dark:text-[#F4F4F5] border border-[#153D3A]/10 dark:border-white/10'
                }`}
              >
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#0D6E68] dark:text-[#5EEAD4] font-semibold">
                      {card.date}
                    </p>
                    <CardIcon
                      className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-[#0D7A74] dark:text-[#5EEAD4]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-sans font-medium text-xl sm:text-[26px] leading-[1.24] sm:leading-[1.22] tracking-[-0.015em] text-[#153D3A] dark:text-[#F4F4F5]">
                    {card.title}
                  </h3>
                </div>

                <div className="flex items-end justify-between gap-3 pt-4 border-t border-[#153D3A]/10 dark:border-white/10">
                  <span className="font-mono text-[11px] sm:text-xs text-[#46605D] dark:text-[#A1A1AA]">
                    {card.meta}
                  </span>
                  <MoreCircleBadge href={card.href} label="Buka" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 11.5 Audit Ilmiah & Referensi Terverifikasi */}
      <section
        id="audit-ilmiah"
        data-nav-theme="light"
        className="scroll-mt-16 sm:scroll-mt-20 bg-[#E6F1EF] dark:bg-[#0E1013] text-[#153D3A] dark:text-[#F4F4F5] py-16 sm:py-24 lg:py-32 px-4 sm:px-10"
      >
        <div className="max-w-[1680px] mx-auto space-y-8 sm:space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <div className="space-y-3 sm:space-y-4 max-w-2xl">
              <Eyebrow>Audit Ilmiah</Eyebrow>
              <h2
                className="font-editorial font-normal leading-[1.08] sm:leading-[1.06] tracking-[-0.02em] text-[#153D3A] dark:text-[#F4F4F5]"
                style={{ fontSize: 'clamp(1.75rem, 4vw, 3.5rem)' }}
              >
                Berbasis Riset Kardiovaskular &amp; Psikofisiologi HRV
              </h2>
            </div>
            <p className="font-sans text-sm sm:text-base text-[#46605D] dark:text-[#A1A1AA] max-w-md leading-relaxed">
              Seluruh statistik konteks dan dasar pemrosesan sinyal POS rPPG merujuk pada publikasi resmi organisasi
              kesehatan dan literatur peer-reviewed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {CARDIA_SOURCES.map((src) => (
              <article
                key={src.id}
                className="rounded-[16px] border border-[#153D3A]/12 dark:border-white/10 bg-[#F7FBFA] dark:bg-[#13171D] p-5 sm:p-8 flex flex-col justify-between gap-4 sm:gap-5"
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between gap-3 text-xs font-mono text-[#46605D] dark:text-[#A1A1AA]">
                    <span className="truncate">{src.organization}</span>
                    <span className="shrink-0">{src.year}</span>
                  </div>
                  <h3 className="font-sans font-semibold text-base sm:text-lg text-[#153D3A] dark:text-[#F4F4F5] leading-snug">
                    {src.title}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-[#46605D] dark:text-[#A1A1AA] leading-relaxed">
                    {src.summary}
                  </p>
                </div>

                <div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E544F] dark:text-[#5EEAD4] hover:underline focus-visible:ring-2 focus-visible:ring-[#0D7A74] rounded"
                  >
                    <span>Baca sumber asli</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Final CTA (Calm Deep Sage-Teal Gradient) */}
      <section
        data-nav-theme="dark"
        className="relative min-h-[68svh] sm:min-h-[82svh] flex items-center justify-center overflow-hidden px-4 sm:px-10 py-16 sm:py-28 text-center text-[#F4FAF9]"
        style={{ background: 'linear-gradient(180deg, #0F524E 0%, #14635E 100%)' }}
      >
        <div
          ref={ctaCirclesRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        >
          <div className="w-[300px] h-[300px] sm:w-[680px] sm:h-[680px] rounded-full border border-white/10" />
          <div className="absolute w-[220px] h-[220px] sm:w-[500px] sm:h-[500px] rounded-[44px] sm:rounded-[64px] border border-[#0FA8A3]/20" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-6 sm:space-y-8">
          <Eyebrow light>Mulai Skrining Sekarang</Eyebrow>
          <h2
            className="font-editorial font-normal leading-[1.06] sm:leading-[1.03] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(2rem, 6vw, 5.2rem)' }}
          >
            Ukur ritme nadimu dalam 20 detik.
          </h2>
          <p className="font-sans text-sm sm:text-lg text-white/80 max-w-xl mx-auto leading-[1.55]">
            Masuk atau daftar akun gratis untuk memindai detak jantung dan menyimpan riwayat tren HRV secara aman.
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-2 max-w-sm sm:max-w-none mx-auto">
            <Link
              href="/scan"
              className="w-full sm:w-auto min-h-[48px] px-7 rounded-full bg-[#FFFFFF] text-[#083532] text-sm font-semibold inline-flex items-center justify-center hover:bg-[#DDEEEC] active:scale-[0.98] transition-colors"
            >
              Mulai scan 20 detik
            </Link>
            <Link
              href="/breathe"
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-full border border-white/30 text-white text-sm font-medium inline-flex items-center justify-center gap-2.5 hover:bg-white/10 active:scale-[0.98] transition-colors"
            >
              <CoralFourDots />
              <span>Buka studio napas</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 13. Footer (Photo Strip Parallax + Calm Deep Teal Footer) */}
      <footer data-nav-theme="dark" className="bg-[#0F524E] dark:bg-[#0A2625] text-[#F4FAF9] overflow-hidden">
        <div className="relative h-36 sm:h-60 overflow-hidden">
          <div ref={footerPhotoRef} className="absolute inset-0 will-change-transform">
            <Image
              src="/hero/autonomic-recovery.jpg"
              alt=""
              fill
              quality={95}
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#004B47]/40" />
          </div>
        </div>

        <div className="relative max-w-[1680px] mx-auto px-4 sm:px-10 py-12 sm:py-24">
          {/* Faint Glass Circle+Square Outlines Bottom-Left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full border border-white/10"
          >
            <div className="w-48 h-48 m-12 rounded-[28px] border border-white/10" />
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12">
            <div className="md:col-span-6 space-y-4 sm:space-y-5">
              <p className="font-sans font-bold text-lg tracking-[-0.02em]">CARDIAEDGE</p>
              <p className="font-sans text-xs sm:text-sm text-white/75 max-w-md leading-relaxed">
                <strong>Zero-Video-Upload &amp; Non-Diagnosis Medis:</strong> Video wajah diproses 100% secara lokal di
                perangkat Anda. CardiaEdge adalah alat skrining kebugaran &amp; kesadaran stres otonom, bukan pengganti
                EKG klinis atau diagnosis dokter.
              </p>
              {PHOTO_CREDITS.length > 0 && (
                <p className="font-sans text-xs text-white/60 max-w-md leading-relaxed">
                  Visual &amp; Ilustrasi Eksklusif oleh Tim CardiaEdge.
                </p>
              )}
            </div>

            <div className="md:col-span-6 grid grid-cols-2 gap-4 sm:gap-6 font-editorial text-base sm:text-xl">
              <div className="flex flex-col gap-1 sm:gap-3">
                <a
                  href="#teknologi"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('teknologi')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center hover:text-[#DDEEEC] transition-colors"
                >
                  Teknologi rPPG
                </a>
                <a
                  href="#privasi"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('privasi')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center hover:text-[#DDEEEC] transition-colors"
                >
                  Privasi Lokal
                </a>
                <a
                  href="#arsitektur"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('arsitektur')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center hover:text-[#DDEEEC] transition-colors"
                >
                  Arsitektur 4 Lapisan
                </a>
                <a
                  href="#alur"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('alur')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center hover:text-[#DDEEEC] transition-colors"
                >
                  Cara Kerja
                </a>
              </div>
              <div className="flex flex-col gap-1 sm:gap-3">
                <a
                  href="#profil-otonom"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('profil-otonom')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center hover:text-[#DDEEEC] transition-colors"
                >
                  Profil Otonom
                </a>
                <a
                  href="#audit-ilmiah"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('audit-ilmiah')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center hover:text-[#DDEEEC] transition-colors"
                >
                  Audit Ilmiah
                </a>
                <Link
                  href={isAuthenticated ? '/dashboard' : '/auth'}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center hover:text-[#DDEEEC] transition-colors"
                >
                  {isAuthenticated ? 'Buka Dashboard' : 'Masuk / Daftar'}
                </Link>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 sm:mt-16 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-xs font-sans text-white/65 text-center sm:text-left">
            <span>© 2026 CardiaEdge · Techcomfest 2027 · SDG 3</span>
            <span>Contactless rPPG &amp; Autonomic Stress Screening</span>
          </div>
        </div>
      </footer>
    </>
  );
}
