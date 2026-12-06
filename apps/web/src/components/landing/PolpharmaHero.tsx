'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useSession } from '@/lib/useSession';
import { CoralFourDots, Eyebrow } from './PolpharmaMotifs';

/**
 * Pinned Hero (1.6x viewport height) dengan Venn-merge circles,
 * gradasi deep-teal ke mint, dan tipografi Didone serif skala besar.
 */
export function PolpharmaHero() {
  const router = useRouter();
  const { status } = useSession();
  const isAuthenticated = status === 'authenticated';
  const wrapperRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const topCircleRef = useRef<HTMLDivElement>(null);
  const bottomCircleRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void apiClient.checkHealth();
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      if (window.innerWidth < 768) {
        if (headlineRef.current) {
          headlineRef.current.style.transform = '';
          headlineRef.current.style.opacity = '';
        }
        return;
      }

      const rect = wrapper.getBoundingClientRect();
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));

      if (topCircleRef.current) {
        topCircleRef.current.style.transform = `translate3d(0, ${(progress * 155).toFixed(1)}px, 0)`;
      }
      if (bottomCircleRef.current) {
        bottomCircleRef.current.style.transform = `translate3d(0, ${(-progress * 155).toFixed(1)}px, 0)`;
      }
      if (headlineRef.current) {
        headlineRef.current.style.transform = `translate3d(0, ${(-progress * 70).toFixed(1)}px, 0) scale(${(
          1 -
          progress * 0.06
        ).toFixed(4)})`;
        headlineRef.current.style.opacity = `${Math.max(0, 1 - progress * 1.25).toFixed(3)}`;
      }
      if (bgRef.current) {
        bgRef.current.style.opacity = `${(1 - progress * 0.35).toFixed(3)}`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleStartScan = () => {
    router.push('/scan');
  };

  return (
    <section
      ref={wrapperRef}
      data-nav-theme="dark"
      className="relative md:h-[140vh] bg-[#0F524E] dark:bg-[#08191B]"
    >
      <div className="md:sticky md:top-0 min-h-[100svh] md:h-[100svh] overflow-hidden flex flex-col justify-between">
        {/* Hero Gradient Layer (tenang dan menyatu mulus ke section berikutnya) */}
        <div
          ref={bgRef}
          aria-hidden="true"
          className="absolute inset-0 will-change-transform bg-gradient-to-b from-[#0C5753] via-[#156E69] to-[#0F524E] dark:from-[#071D1E] dark:via-[#083B39] dark:to-[#0A2625]"
        />

        {/* Venn-Merge Translucent Circles */}
        <div
          ref={topCircleRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[8%] w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full bg-[#004B47]/45 border border-white/10 will-change-transform"
        />
        <div
          ref={bottomCircleRef}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 left-[12%] w-[320px] h-[320px] sm:w-[500px] sm:h-[500px] rounded-full bg-white/18 border border-white/25 backdrop-blur-[2px] will-change-transform"
        />

        {/* Center Editorial Display */}
        <div
          ref={headlineRef}
          className="relative z-10 max-w-[1680px] w-full mx-auto px-5 sm:px-10 pt-28 pb-10 flex-1 flex flex-col justify-center will-change-transform"
        >
          <div className="max-w-5xl space-y-7">
            <Eyebrow light>PulseCam rPPG · Skrining Kardiovaskular &amp; Otonom</Eyebrow>

            <h1
              className="font-editorial font-normal text-white tracking-[-0.02em] leading-[1.03]"
              style={{ fontSize: 'clamp(2.75rem, 6.2vw, 5.4rem)' }}
            >
              Membaca ritme jantung, memetakan{' '}
              <span className="italic text-[#DDEEEC]">stres otonom</span> dari kamera biasa.
            </h1>

            <p className="font-sans text-base sm:text-lg text-white/85 max-w-2xl leading-[1.55]">
              Dalam 20 detik, CardiaEdge mengekstrak BPM, HRV (RMSSD, SDNN, pNN50, LF/HF), dan Autonomic Stress Score
              langsung di browser tanpa smartwatch dan tanpa mengunggah satu frame video pun.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleStartScan}
                className="h-12 px-7 rounded-full bg-[#C9382E] text-white text-sm font-medium inline-flex items-center hover:brightness-105 transition-all cursor-pointer"
              >
                Mulai scan 20 detik
              </button>

              <Link
                href={isAuthenticated ? '/dashboard' : '/auth'}
                className="h-12 px-6 rounded-full border border-white/35 bg-white/10 backdrop-blur-sm text-white text-sm font-medium inline-flex items-center gap-2.5 hover:bg-white/20 transition-colors"
              >
                <CoralFourDots />
                <span>{isAuthenticated ? 'Buka Dashboard' : 'Masuk atau daftar'}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom-Left Scroll Cue */}
        <div className="relative z-10 max-w-[1680px] w-full mx-auto px-5 sm:px-10 pb-8 flex items-center justify-between">
          <a
            href="#intro-statement"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById('intro-statement');
              if (el) {
                const top = el.getBoundingClientRect().top + window.scrollY;
                window.scrollTo({ top, behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center gap-3 text-xs font-sans uppercase tracking-[0.1em] text-white/90 hover:text-white transition-colors"
          >
            <span className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>Gulir untuk jelajahi</span>
          </a>

          <span className="hidden sm:inline-block font-sans text-xs text-white/75 tracking-[0.06em]">
            0 KB VIDEO UPLOAD · ZERO HARDWARE
          </span>
        </div>
      </div>
    </section>
  );
}
