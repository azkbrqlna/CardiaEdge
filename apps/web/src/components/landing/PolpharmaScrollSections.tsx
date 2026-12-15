'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Eyebrow, HairlineRule, ScrollFillText } from './PolpharmaMotifs';

export function PolpharmaScrollSections() {
  // Section 3: Full-bleed photo parallax
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const photoImgRef = useRef<HTMLDivElement>(null);
  const photoFgRef = useRef<HTMLDivElement>(null);

  // Section 6: Pinned statement (circle wipe + word fill)
  const stmtRef = useRef<HTMLDivElement>(null);
  const [stmtProgress, setStmtProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => {
        setStmtProgress(1);
      });
      return () => window.cancelAnimationFrame(id);
    }

    let rafId = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const isDesktop = window.innerWidth >= 768;

      // Section 3 photo parallax (multi-layer)
      if (photoWrapRef.current && photoImgRef.current && isDesktop) {
        const rect = photoWrapRef.current.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        photoImgRef.current.style.transform = `translate3d(0, ${(centerOffset * -0.22).toFixed(1)}px, 0) scale(1.14)`;
        if (photoFgRef.current) {
          photoFgRef.current.style.transform = `translate3d(0, ${(centerOffset * 0.08).toFixed(1)}px, 0)`;
        }
      }

      // Section 6 Pinned Statement
      if (stmtRef.current) {
        const rect = stmtRef.current.getBoundingClientRect();
        if (isDesktop) {
          const scrollable = Math.max(1, stmtRef.current.offsetHeight - vh);
          const prog = Math.max(0, Math.min(1, -rect.top / scrollable));
          setStmtProgress(prog);
        } else {
          const prog = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.65)));
          setStmtProgress(prog);
        }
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

  const circleRadiusPct = Math.round(18 + stmtProgress * 125);

  return (
    <>
      {/* 2. Framed Intro Statement (Calm Deep Teal) */}
      <section
        id="intro-statement"
        data-nav-theme="dark"
        className="bg-[#0F524E] dark:bg-[#0A2625] text-[#F4FAF9] py-14 sm:py-28 lg:py-36 px-4 sm:px-10"
      >
        <div className="max-w-[1680px] mx-auto">
          <div className="relative rounded-[20px] border border-white/18 px-5 py-12 sm:px-14 sm:py-24 text-center">
            <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
              <Eyebrow light>Visi Aksesibilitas Kesehatan</Eyebrow>
              <h2
                className="font-editorial font-normal leading-[1.12] sm:leading-[1.08] tracking-[-0.02em] text-[#F4FAF9]"
                style={{ fontSize: 'clamp(1.6rem, 4.2vw, 3.9rem)' }}
              >
                Kesadaran stres otonom tidak seharusnya bergantung pada perangkat wearable mahal. Cukup kamera laptop
                atau ponsel yang sudah kamu genggam sehari-hari.
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Full-Bleed Photo Parallax + Editorial Overlay */}
      <section
        id="teknologi"
        ref={photoWrapRef}
        data-nav-theme="dark"
        className="scroll-mt-16 sm:scroll-mt-20 relative min-h-[62svh] sm:min-h-[84svh] overflow-hidden bg-[#0F524E] dark:bg-[#0A2625] flex items-center"
      >
        <div ref={photoImgRef} className="absolute inset-0 will-change-transform">
          <Image
            src="/hero/rppg-optics.jpg"
            alt="Ilustrasi pemindaian optik rPPG tanpa sentuhan pada area dahi dan pipi"
            fill
            quality={95}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#004B47]/85 via-[#004B47]/55 to-[#004B47]/70" />
        </div>

        <div
          ref={photoFgRef}
          className="relative z-10 max-w-[1680px] w-full mx-auto px-4 sm:px-10 py-14 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-end will-change-transform"
        >
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-white">
            <Eyebrow light>PulseCam Engine</Eyebrow>
            <h2
              className="font-editorial font-normal leading-[1.1] sm:leading-[1.06] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(1.65rem, 4.2vw, 3.6rem)' }}
            >
              Membaca refleksi cahaya kapiler di kulit wajah, tanpa elektroda dan tanpa menyentuh tubuh.
            </h2>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="w-full max-w-md rounded-[20px] border border-white/25 bg-[#004B47]/60 backdrop-blur-md p-5 sm:p-7 text-white space-y-4 sm:space-y-5">
              <p className="font-sans text-[11px] sm:text-xs uppercase tracking-[0.1em] text-[#DDEEEC]">
                Ekstraksi Sinyal Optik (rPPG)
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 border-t border-white/15 pt-4">
                <div>
                  <p className="font-editorial text-xl sm:text-3xl">3 ROI</p>
                  <p className="font-sans text-[11px] text-white/75 mt-1">Dahi &amp; Pipi</p>
                </div>
                <div>
                  <p className="font-editorial text-xl sm:text-3xl">30 fps</p>
                  <p className="font-sans text-[11px] text-white/75 mt-1">Lokal Browser</p>
                </div>
                <div>
                  <p className="font-editorial text-xl sm:text-3xl">POS</p>
                  <p className="font-sans text-[11px] text-white/75 mt-1">Tahan Gerak</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Stats Strip (Soft Paper Mint, nyaman tanpa silau putih murni) */}
      <section
        data-nav-theme="light"
        className="relative z-10 bg-[#F2F8F7] dark:bg-[#13171D] text-[#153D3A] dark:text-[#F4F4F5] py-14 sm:py-24 lg:py-32 px-4 sm:px-10"
      >
        <div className="max-w-[1680px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 md:gap-12">
            {[
              {
                num: '20 dtk',
                label: 'Durasi pemindaian wajah rPPG via webcam untuk mengekstrak BPM & HRV secara real-time.',
              },
              {
                num: '0 KB',
                label: 'Citra atau video wajah yang dikirim ke server. Seluruh DSP berjalan lokal di browser.',
              },
              {
                num: '4',
                label: 'Profil kondisi otonom terkalibrasi lengkap dengan protokol pernapasan & rencana 7 hari.',
              },
            ].map((stat) => (
              <div key={stat.num} className="space-y-3.5 sm:space-y-5">
                <HairlineRule />
                <p className="font-editorial font-normal text-4xl sm:text-[56px] lg:text-[64px] leading-none tracking-[-0.02em] text-[#14504B] dark:text-[#5EEAD4] tabular-nums">
                  {stat.num}
                </p>
                <p className="font-sans text-sm sm:text-base text-[#46605D] dark:text-[#A1A1AA] leading-[1.55] max-w-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Pinned Statement Sequence (Soft Circle Wipe + Word-Fill Paragraph) */}
      <section
        id="privasi"
        ref={stmtRef}
        data-nav-theme="light"
        className="scroll-mt-16 relative md:h-[155vh] bg-[#E6F1EF] dark:bg-[#0E1013]"
      >
        <div className="md:sticky md:top-0 md:h-[100svh] overflow-hidden flex items-center bg-[#E6F1EF] dark:bg-[#0E1013]">
          {/* Expanding Soft Paper Circle Wipe */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#F2F8F7] dark:bg-[#13171D] transition-[clip-path] duration-75"
            style={{
              clipPath: `circle(${circleRadiusPct}% at 18% 50%)`,
            }}
          />

          <div className="relative z-10 max-w-[1680px] w-full mx-auto px-4 sm:px-10 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-44 h-44 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full overflow-hidden border border-[#153D3A]/15 dark:border-white/12">
                <Image
                  src="/hero/calm-privacy.jpg"
                  alt="Visualisasi kaca frosted deep-teal dan mint yang melambangkan privasi biometrik lokal"
                  fill
                  quality={95}
                  sizes="(max-width: 768px) 360px, 640px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <Eyebrow>Privasi Tanpa Kompromi</Eyebrow>
              <p
                className="font-editorial font-normal leading-[1.16] sm:leading-[1.12] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.45rem, 3.6vw, 3.35rem)' }}
              >
                <ScrollFillText
                  text="Setiap frame webcam diproses langsung di memori browser. Tidak ada rekaman wajah yang disimpan, tidak ada unggahan video ke cloud. Hanya angka BPM dan HRV yang kamu kendalikan sepenuhnya."
                  progress={stmtProgress}
                />
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
