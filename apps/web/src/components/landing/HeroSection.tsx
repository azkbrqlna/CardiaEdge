'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { STORAGE_KEYS } from '@/lib/constants';
import { PulseWaveCanvas } from './PulseWaveCanvas';

const HERO_SPECS = [
  { value: '20 DTK', label: 'Durasi Pindai Kamera' },
  { value: '0.7–3.5 HZ', label: 'Pita Filter POS rPPG' },
  { value: '0 KB', label: 'Video Terunggah ke Server' },
] as const;

export function HeroSection() {
  const router = useRouter();
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const contentLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void apiClient.checkHealth();
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let ticking = false;

    const updateParallax = () => {
      ticking = false;
      if (window.innerWidth < 768) {
        if (bgLayerRef.current) bgLayerRef.current.style.transform = '';
        if (contentLayerRef.current) {
          contentLayerRef.current.style.transform = '';
          contentLayerRef.current.style.opacity = '';
        }
        return;
      }

      const y = Math.min(window.scrollY, 720);
      if (bgLayerRef.current) {
        bgLayerRef.current.style.transform = `translate3d(0, ${(y * 0.26).toFixed(1)}px, 0) scale(${(
          1 +
          y * 0.00012
        ).toFixed(4)})`;
      }
      if (contentLayerRef.current) {
        contentLayerRef.current.style.transform = `translate3d(0, ${(y * 0.1).toFixed(1)}px, 0)`;
        contentLayerRef.current.style.opacity = `${Math.max(0.25, 1 - y / 720).toFixed(3)}`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateParallax, { passive: true });
    updateParallax();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateParallax);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleStartScan = () => {
    try {
      const currentMode = window.localStorage.getItem(STORAGE_KEYS.mode);
      if (!currentMode) {
        window.localStorage.setItem(STORAGE_KEYS.mode, 'guest');
      }
    } catch {
      // Abaikan jika penyimpanan lokal diblokir
    }
    router.push('/scan');
  };

  return (
    <section className="relative min-h-[calc(100svh-4rem)] flex flex-col justify-between overflow-hidden border-b hairline-border bg-[var(--bg)]">
      {/* Layer Visual Atmosferik + Gelombang Nadi Organik */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform origin-center"
      >
        <Image
          src="/hero/hero-calm-pulse.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-25 dark:opacity-15"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)]/50 via-[var(--bg)]/70 to-[var(--bg)]" />
        <div className="absolute inset-x-0 bottom-16 h-64 sm:h-80 opacity-85">
          <PulseWaveCanvas />
        </div>
      </div>

      {/* Konten Utama Editorial */}
      <div
        ref={contentLayerRef}
        className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-14 sm:pt-20 pb-10 flex-1 flex flex-col justify-center will-change-transform"
      >
        <div className="max-w-4xl space-y-7">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--primary)]">
            PulseCam rPPG · Skrining Kardiovaskular &amp; Saraf Otonom Tanpa Alat
          </p>

          <h1
            className="font-display font-extrabold text-[var(--ink)] tracking-[-0.035em] leading-[1.03]"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.85rem)' }}
          >
            Membaca <span className="font-editorial italic font-normal text-[var(--primary)]">ritme jantung,</span>{' '}
            memetakan <span className="font-editorial italic font-normal">stres otonom</span> dari kamera biasa.
          </h1>

          <p className="text-base sm:text-xl text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Dalam 20 detik, CardiaEdge mengekstrak <strong>BPM</strong>, <strong>HRV</strong> (RMSSD, SDNN, pNN50,
            LF/HF), dan <strong>Autonomic Stress Score</strong> langsung di browser—tanpa smartwatch dan tanpa
            mengirim satu frame video pun ke server.
          </p>

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <button
              type="button"
              onClick={handleStartScan}
              className="min-h-[48px] px-7 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-sm font-bold inline-flex items-center gap-2.5 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
            >
              <span>Mulai Scan 20 Detik</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <Link
              href="/auth"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)] hover:text-[var(--primary)] transition-colors border-b border-current pb-0.5"
            >
              <span>Masuk atau Lanjut sebagai Tamu</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Strip Spesifikasi Teknis Bawah */}
      <div className="relative z-10 border-t hairline-border bg-[var(--bg)]/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hairline)]">
          {HERO_SPECS.map((spec) => (
            <div key={spec.label} className="py-4 sm:px-6 first:sm:pl-0 last:sm:pr-0 flex items-baseline justify-between sm:block">
              <p className="font-mono text-lg sm:text-xl font-semibold text-[var(--ink)] tabular-nums">
                {spec.value}
              </p>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">{spec.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
