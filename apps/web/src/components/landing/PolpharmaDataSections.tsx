'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CARDIA_SOURCES } from '@/data/sources';
import { PHOTO_CREDITS } from '@/data/photoCredits';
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
    date: '01 • MODUL INTI',
    title: 'PulseCam rPPG Scanner 20 Detik',
    href: '/scan',
    variant: 'white' as const,
  },
  {
    date: '02 • ANALITIK',
    title: 'Dashboard Biometrik & What-If Simulator',
    href: '/dashboard',
    variant: 'dark' as const,
  },
  {
    date: '03 • PEMULIHAN',
    title: 'AI Recovery Coach & Check-In 7 Hari',
    href: '/recovery',
    variant: 'bright' as const,
  },
  {
    date: '04 • BIOFEEDBACK',
    title: 'Studio Napas Cyclic Sighing & 4-7-8',
    href: '/breathe',
    variant: 'white' as const,
  },
] as const;

export function PolpharmaDataSections() {
  const glassCircleRef = useRef<HTMLDivElement>(null);
  const glassSquareRef = useRef<HTMLDivElement>(null);
  const glassWrapRef = useRef<HTMLDivElement>(null);
  const ctaCirclesRef = useRef<HTMLDivElement>(null);
  const footerPhotoRef = useRef<HTMLDivElement>(null);

  // Draggable carousel state (no snap, momentum)
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0 });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;

      if (glassWrapRef.current && glassCircleRef.current && glassSquareRef.current) {
        const rect = glassWrapRef.current.getBoundingClientRect();
        const split = Math.max(0, Math.min(1, (vh * 0.9 - rect.top) / (vh * 0.72)));
        const maxShift =
          window.innerWidth >= 1280
            ? 520
            : window.innerWidth >= 1024
              ? 420
              : window.innerWidth >= 768
                ? 280
                : 130;
        const shiftX = split * maxShift;
        const driftY = (split - 0.5) * 44;

        glassCircleRef.current.style.transform = `translate3d(${(-shiftX).toFixed(1)}px, ${(-driftY).toFixed(1)}px, 0)`;
        glassSquareRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${driftY.toFixed(1)}px, 0)`;
      }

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
    const track = trackRef.current;
    if (!track) return;
    setIsDragging(true);
    dragState.current = { startX: e.clientX, scrollLeft: track.scrollLeft };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx * 1.15;
  };

  const stopDrag = () => setIsDragging(false);

  return (
    <>
      {/* 8. Glass Interstitial Heading */}
      <section
        ref={glassWrapRef}
        data-nav-theme="light"
        className="relative overflow-hidden bg-[#E8F3F1] text-[#0A3D3A] py-32 sm:py-44 px-5 sm:px-10"
      >
        <div className="max-w-[1680px] mx-auto relative flex items-center justify-center text-center">
          <h2
            className="font-editorial font-normal leading-[1.0] tracking-[-0.02em] text-[#004B47]"
            style={{ fontSize: 'clamp(2.8rem, 7vw, 6rem)' }}
          >
            Sains Kardiovaskular.
            <br />
            Privasi Lokal.
          </h2>

          {/* Frosted-Glass Circle (moves far left) & Squircle (moves far right) on scroll */}
          <div
            ref={glassCircleRef}
            aria-hidden="true"
            className="pointer-events-none absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-[#0FA8A3]/40 bg-white/20 backdrop-blur-[6px] will-change-transform"
          />
          <div
            ref={glassSquareRef}
            aria-hidden="true"
            className="pointer-events-none absolute w-52 h-52 sm:w-72 sm:h-72 rounded-[36px] border border-[#004B47]/20 bg-white/20 backdrop-blur-[6px] will-change-transform"
          />
        </div>
      </section>

      {/* 9. Sticky Lifecycle ("Alur Pemindaian") */}
      <section id="alur" data-nav-theme="light" className="bg-white text-[#0A3D3A] py-28 sm:py-36 px-5 sm:px-10">
        <div className="max-w-[1680px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <Eyebrow>Alur Pemindaian</Eyebrow>
            <h2
              className="font-editorial font-normal leading-[1.06] tracking-[-0.02em] text-[#0A3D3A]"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.8rem)' }}
            >
              Dari tangkapan kamera hingga rencana pemulihan.
            </h2>
            <p className="font-sans text-base text-[#5F7371] leading-[1.55] max-w-md">
              Seluruh tahapan dirancang modular agar akurat, transparan, dan mudah dijelaskan secara ilmiah.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {LIFECYCLE_PHASES.map((phase) => (
              <div key={phase.code} className="space-y-4 pb-4">
                <HairlineRule />
                <div className="flex items-start gap-5 pt-2">
                  <NumberBadge value={phase.code} />
                  <div className="space-y-1.5">
                    <h3 className="font-sans font-semibold text-lg text-[#0A3D3A]">{phase.title}</h3>
                    <p className="font-sans text-[15px] text-[#5F7371] leading-relaxed">{phase.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Data Table Section ("Profil Otonom") */}
      <section id="profil-otonom" data-nav-theme="light" className="bg-[#DDEEEC] text-[#0A3D3A] py-28 sm:py-36 px-5 sm:px-10">
        <div className="max-w-[1680px] mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-4">
              <Eyebrow>Profil Otonom</Eyebrow>
              <h2
                className="font-editorial font-normal leading-[1.06] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(2.15rem, 4vw, 3.6rem)' }}
              >
                Klasifikasi Kondisi Saraf Otonom
              </h2>
            </div>
            <MoreCircleBadge href="/scan" label="Uji dengan scan / demo" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse font-sans text-[15px]">
              <thead>
                <tr className="bg-[#E8F3F1] text-[#0A3D3A] text-xs uppercase tracking-[0.08em]">
                  <th className="py-4 px-5 font-medium rounded-tl-xl">Kode</th>
                  <th className="py-4 px-5 font-medium">Profil Otonom</th>
                  <th className="py-4 px-5 font-medium">Karakteristik HRV</th>
                  <th className="py-4 px-5 font-medium">Tingkat Stres</th>
                  <th className="py-4 px-5 font-medium rounded-tr-xl text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#004B47]/15">
                {PROFILE_ROWS.map((row) => (
                  <tr key={row.code} className="hover:bg-white/45 transition-colors">
                    <td className="py-5 px-5 font-mono text-xs text-[#5F7371]">{row.code}</td>
                    <td className="py-5 px-5 font-semibold text-[#0A3D3A]">{row.name}</td>
                    <td className="py-5 px-5 text-[#5F7371]">{row.signature}</td>
                    <td className="py-5 px-5">
                      <span className="inline-flex items-center gap-2 text-[#0A3D3A]">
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
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#0A3D3A] hover:text-[#004B47]"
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

      {/* 11. Draggable Card Carousel (No snap, momentum drag, 3rd card cut off) */}
      <section data-nav-theme="light" className="bg-white text-[#0A3D3A] py-28 sm:py-36 overflow-hidden">
        <div className="max-w-[1680px] mx-auto px-5 sm:px-10 mb-10 space-y-4">
          <Eyebrow>Jelajahi Modul</Eyebrow>
          <h2
            className="font-editorial font-normal leading-[1.06] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(2.15rem, 4vw, 3.6rem)' }}
          >
            Ekosistem Terpadu dari Pindai hingga Pemulihan
          </h2>
          <p className="font-sans text-sm text-[#5F7371]">Geser secara horizontal untuk melihat seluruh modul.</p>
        </div>

        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDrag}
          onPointerLeave={stopDrag}
          className={`flex gap-6 pl-5 sm:pl-10 pr-24 overflow-x-auto select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
        >
          {MODULE_CARDS.map((card) => {
            const isDark = card.variant === 'dark';
            const isBright = card.variant === 'bright';
            const bgClass = isDark
              ? 'bg-gradient-to-br from-[#004B47] to-[#005F5A] text-white'
              : isBright
                ? 'bg-[#0FA8A3] text-white'
                : 'bg-[#E8F3F1] text-[#0A3D3A] border border-[#004B47]/15';

            return (
              <div
                key={card.title}
                className={`shrink-0 w-[300px] sm:w-[440px] lg:w-[540px] h-[420px] sm:h-[520px] rounded-[16px] p-7 sm:p-10 flex flex-col justify-between ${bgClass}`}
              >
                <div className="space-y-4">
                  <p className={`font-sans text-xs tracking-[0.08em] ${isDark || isBright ? 'text-white/75' : 'text-[#5F7371]'}`}>
                    {card.date}
                  </p>
                  <h3 className="font-sans font-medium text-2xl sm:text-[28px] leading-[1.2] tracking-[-0.01em]">
                    {card.title}
                  </h3>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-current/20">
                    <Image
                      src="/hero/calm-privacy.jpg"
                      alt=""
                      fill
                      quality={95}
                      sizes="320px"
                      className="object-cover pointer-events-none"
                    />
                  </div>
                  <MoreCircleBadge href={card.href} label="Buka" dark={isDark || isBright} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 11.5 Audit Ilmiah & Referensi Terverifikasi */}
      <section id="audit-ilmiah" data-nav-theme="light" className="bg-[#E8F3F1] text-[#0A3D3A] py-24 sm:py-32 px-5 sm:px-10">
        <div className="max-w-[1680px] mx-auto space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <Eyebrow>Audit Ilmiah</Eyebrow>
              <h2
                className="font-editorial font-normal leading-[1.06] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(2.15rem, 4vw, 3.5rem)' }}
              >
                Berbasis Riset Kardiovaskular &amp; Psikofisiologi HRV
              </h2>
            </div>
            <p className="font-sans text-sm sm:text-base text-[#435755] max-w-md leading-relaxed">
              Seluruh statistik konteks dan dasar pemrosesan sinyal POS rPPG merujuk pada publikasi resmi organisasi
              kesehatan dan literatur peer-reviewed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CARDIA_SOURCES.map((src) => (
              <article
                key={src.id}
                className="rounded-[16px] border border-[#004B47]/15 bg-white p-6 sm:p-8 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 text-xs font-mono text-[#435755]">
                    <span>{src.organization}</span>
                    <span>{src.year}</span>
                  </div>
                  <h3 className="font-sans font-semibold text-lg text-[#0A3D3A] leading-snug">{src.title}</h3>
                  <p className="font-sans text-sm text-[#435755] leading-relaxed">{src.summary}</p>
                </div>

                <div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004B47] hover:underline focus-visible:ring-2 focus-visible:ring-[#004B47] rounded"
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

      {/* 12. Final CTA (Dark Teal Gradient ~100vh) */}
      <section
        data-nav-theme="dark"
        className="relative min-h-[85svh] flex items-center justify-center overflow-hidden px-5 sm:px-10 py-28 text-center text-white"
        style={{ background: 'linear-gradient(180deg, #004B47 0%, #005F5A 100%)' }}
      >
        <div
          ref={ctaCirclesRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        >
          <div className="w-[460px] h-[460px] sm:w-[680px] sm:h-[680px] rounded-full border border-white/10" />
          <div className="absolute w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] rounded-[64px] border border-[#0FA8A3]/20" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <Eyebrow light>Mulai Skrining Sekarang</Eyebrow>
          <h2
            className="font-editorial font-normal leading-[1.03] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(2.6rem, 6vw, 5.2rem)' }}
          >
            Ukur ritme nadimu dalam 20 detik.
          </h2>
          <p className="font-sans text-base sm:text-lg text-white/80 max-w-xl mx-auto leading-[1.55]">
            Masuk atau daftar akun gratis untuk memindai detak jantung dan menyimpan riwayat tren HRV secara aman.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/scan"
              className="h-12 px-7 rounded-full bg-white text-[#0A3D3A] text-sm font-medium inline-flex items-center hover:bg-[#DDEEEC] transition-colors"
            >
              Mulai scan 20 detik
            </Link>
            <Link
              href="/breathe"
              className="h-12 px-6 rounded-full border border-white/30 text-white text-sm font-medium inline-flex items-center gap-2.5 hover:bg-white/10 transition-colors"
            >
              <CoralFourDots />
              <span>Buka studio napas</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 13. Footer (Photo Strip Parallax + Deep Teal Footer) */}
      <footer data-nav-theme="dark" className="bg-[#004B47] text-white overflow-hidden">
        <div className="relative h-44 sm:h-60 overflow-hidden">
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

        <div className="relative max-w-[1680px] mx-auto px-5 sm:px-10 py-16 sm:py-24">
          {/* Faint Glass Circle+Square Outlines Bottom-Left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full border border-white/10"
          >
            <div className="w-48 h-48 m-12 rounded-[28px] border border-white/10" />
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-12">
            <div className="md:col-span-6 space-y-5">
              <p className="font-sans font-bold text-lg tracking-[-0.02em]">CARDIAEDGE</p>
              <p className="font-sans text-sm text-white/75 max-w-md leading-relaxed">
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

            <div className="md:col-span-6 grid grid-cols-2 gap-6 font-editorial text-xl">
              <div className="flex flex-col gap-3">
                <a
                  href="#teknologi"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('teknologi')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#DDEEEC] transition-colors"
                >
                  Teknologi rPPG
                </a>
                <a
                  href="#privasi"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('privasi')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#DDEEEC] transition-colors"
                >
                  Privasi Lokal
                </a>
                <a
                  href="#alur"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('alur')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#DDEEEC] transition-colors"
                >
                  Cara Kerja
                </a>
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href="#profil-otonom"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('profil-otonom')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#DDEEEC] transition-colors"
                >
                  Profil Otonom
                </a>
                <a
                  href="#audit-ilmiah"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('audit-ilmiah')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#DDEEEC] transition-colors"
                >
                  Audit Ilmiah
                </a>
                <Link href="/auth" className="hover:text-[#DDEEEC] transition-colors">
                  Masuk / Daftar
                </Link>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-16 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-sans text-white/65">
            <span>© 2026 CardiaEdge · Techcomfest 2027 · SDG 3</span>
            <span>Contactless rPPG &amp; Autonomic Stress Screening</span>
          </div>
        </div>
      </footer>
    </>
  );
}
