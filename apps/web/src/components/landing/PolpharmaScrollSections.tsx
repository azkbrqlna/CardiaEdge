'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Eyebrow, HairlineRule, NumberBadge, ScrollFillText } from './PolpharmaMotifs';

const WHAT_WE_DO_ITEMS = [
  {
    code: '1.1',
    title: 'Kunci ROI Wajah Lokal',
    desc: 'MediaPipe Face Mesh mengunci dahi & kedua pipi pada 30 fps langsung di browser.',
  },
  {
    code: '1.2',
    title: 'Ekstraksi Sinyal POS rPPG',
    desc: 'Filter bandpass 0.7–3.5 Hz memisahkan denyut kapiler dari artefak gerak & cahaya.',
  },
  {
    code: '1.3',
    title: 'Metrik HRV & ML Analyzer',
    desc: 'Menghitung BPM, RMSSD, SDNN, pNN50, LF/HF lalu memetakan skor stres 0–100.',
  },
] as const;

const PILLARS = [
  {
    step: '01',
    tab: 'PulseCam Edge',
    title: 'Pemindaian Nadi 20 Detik Tanpa Sentuhan',
    body: 'Kamera laptop atau ponsel biasa membaca perubahan mikroskopis rona kapiler wajah secara lokal—dilengkapi Signal Quality Index (SQI) dan 3 preset demo bila tanpa webcam.',
  },
  {
    step: '02',
    tab: 'ML Autonomic',
    title: 'Klastering & Skor Stres Terkalibrasi',
    body: 'Model K-Means & Random Forest menganalisis angka HRV dan konteks tidur/kafein untuk memetakan keseimbangan Simpatetik (Fight-or-Flight) vs Parasimpatetik (Rest-and-Digest).',
  },
  {
    step: '03',
    tab: 'What-If Simulator',
    title: 'Simulasi Dampak Pemulihan Secara Instan',
    body: 'Uji skenario perubahan jam tidur, asupan kafein, atau peningkatan RMSSD terhadap Autonomic Stress Score sebelum membuat keputusan harian.',
  },
  {
    step: '04',
    tab: 'Recovery Coach',
    title: 'Panduan Napas & Protokol 7 Hari',
    body: 'Gemini AI (dengan fallback protokol standar) menyusun aksi penenang 3–5 menit dan rencana regulasi 7 hari yang tersinkron dengan Studio Napas.',
  },
] as const;

export function PolpharmaScrollSections() {
  // Section 3: Full-bleed photo parallax
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const photoImgRef = useRef<HTMLDivElement>(null);
  const photoFgRef = useRef<HTMLDivElement>(null);

  // Section 5: What we do (multi-layer parallax + word fill)
  const whatRef = useRef<HTMLDivElement>(null);
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const [whatFill, setWhatFill] = useState(0);

  // Section 6: Pinned statement (circle wipe + word fill)
  const stmtRef = useRef<HTMLDivElement>(null);
  const [stmtProgress, setStmtProgress] = useState(0);

  // Section 7: Pinned 4-step pillars
  const pillarsRef = useRef<HTMLDivElement>(null);
  const [activePillar, setActivePillar] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => {
        setWhatFill(1);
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

      // Section 5 What we do
      if (whatRef.current) {
        const rect = whatRef.current.getBoundingClientRect();
        const prog = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.65)));
        setWhatFill(prog);

        if (isDesktop) {
          const offset = rect.top - vh * 0.5;
          if (orb1Ref.current) orb1Ref.current.style.transform = `translate3d(0, ${(offset * -0.14).toFixed(1)}px, 0)`;
          if (orb2Ref.current) orb2Ref.current.style.transform = `translate3d(0, ${(offset * 0.1).toFixed(1)}px, 0)`;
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

      // Section 7 Pinned Pillars
      if (pillarsRef.current && isDesktop) {
        const rect = pillarsRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, pillarsRef.current.offsetHeight - vh);
        const prog = Math.max(0, Math.min(0.999, -rect.top / scrollable));
        setActivePillar(Math.min(3, Math.floor(prog * 4)));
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
  const imgBlurPx = Math.max(0, (1 - stmtProgress * 1.4) * 10);
  const currentPillar = PILLARS[activePillar];
  const arcCircumference = 2 * Math.PI * 140;
  const arcDashOffset = arcCircumference * (1 - (activePillar + 1) / 4);

  return (
    <>
      {/* 2. Framed Intro Statement (Deep Teal) */}
      <section
        id="intro-statement"
        data-nav-theme="dark"
        className="bg-[#004B47] text-white py-28 sm:py-40 px-5 sm:px-10"
      >
        <div className="max-w-[1680px] mx-auto">
          <div className="relative rounded-[20px] border border-white/20 px-6 py-20 sm:px-16 sm:py-28 text-center">
            <div className="max-w-4xl mx-auto space-y-6">
              <Eyebrow light>Visi &amp; Privasi Biometrik</Eyebrow>
              <h2
                className="font-editorial font-normal leading-[1.08] tracking-[-0.02em] text-white"
                style={{ fontSize: 'clamp(2rem, 4.4vw, 3.9rem)' }}
              >
                Kesadaran stres otonom tidak seharusnya bergantung pada perangkat mahal—cukup kamera yang sudah kamu
                genggam, diproses 100% di browsermu.
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Full-Bleed Photo Parallax + Editorial Overlay */}
      <section
        ref={photoWrapRef}
        data-nav-theme="dark"
        className="relative min-h-[78vh] sm:min-h-[88vh] overflow-hidden bg-[#004B47] flex items-center"
      >
        <div ref={photoImgRef} className="absolute inset-0 will-change-transform">
          <Image
            src="/hero/pb-biotech-lab.jpg"
            alt="Ruang kerja tenang bernuansa deep-teal dengan pencahayaan alami"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#004B47]/80 via-[#004B47]/45 to-[#004B47]/65" />
        </div>

        <div
          ref={photoFgRef}
          className="relative z-10 max-w-[1680px] w-full mx-auto px-5 sm:px-10 py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end will-change-transform"
        >
          <div className="lg:col-span-7 space-y-5 text-white">
            <Eyebrow light>PulseCam Engine</Eyebrow>
            <h2
              className="font-editorial font-normal leading-[1.06] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.6rem)' }}
            >
              Membaca refleksi cahaya kapiler di kulit wajah—tanpa elektroda, tanpa menyentuh tubuh.
            </h2>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="w-full max-w-md rounded-[20px] border border-white/25 bg-[#004B47]/55 backdrop-blur-md p-6 sm:p-7 text-white space-y-5">
              <p className="font-sans text-xs uppercase tracking-[0.1em] text-[#DDEEEC]">
                Ekstraksi Sinyal Optik (rPPG)
              </p>
              <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-4">
                <div>
                  <p className="font-editorial text-2xl sm:text-3xl">3 ROI</p>
                  <p className="font-sans text-[11px] text-white/75 mt-1">Dahi &amp; Pipi</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl sm:text-3xl">30 fps</p>
                  <p className="font-sans text-[11px] text-white/75 mt-1">Lokal Browser</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl sm:text-3xl">POS</p>
                  <p className="font-sans text-[11px] text-white/75 mt-1">Tahan Gerak</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <span className="absolute bottom-4 right-5 z-10 px-2.5 py-1 rounded-full bg-[#004B47]/70 backdrop-blur-sm border border-white/20 text-[10px] font-sans tracking-[0.08em] text-white/80">
          AI GENERATED
        </span>
      </section>

      {/* 4. Stats Strip (White) */}
      <section data-nav-theme="light" className="relative z-10 bg-white text-[#0A3D3A] py-24 sm:py-32 px-5 sm:px-10">
        <div className="max-w-[1680px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                num: '20 dtk',
                label: 'Durasi pemindaian wajah rPPG via webcam untuk mengekstrak BPM & HRV secara real-time.',
              },
              {
                num: '0 KB',
                label: 'Citra atau video wajah yang dikirim ke server—seluruh DSP berjalan lokal di browser.',
              },
              {
                num: '4',
                label: 'Profil kondisi otonom terkalibrasi lengkap dengan protokol pernapasan & rencana 7 hari.',
              },
            ].map((stat) => (
              <div key={stat.num} className="space-y-5">
                <HairlineRule />
                <p className="font-editorial font-normal text-5xl sm:text-[64px] leading-none tracking-[-0.02em] text-[#004B47] tabular-nums">
                  {stat.num}
                </p>
                <p className="font-sans text-base text-[#5F7371] leading-[1.55] max-w-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. "What We Do" — Multi-Layer Parallax + Scroll-Linked Text Fill (Pale Mint) */}
      <section
        ref={whatRef}
        data-nav-theme="light"
        className="relative overflow-hidden bg-[#DDEEEC] text-[#0A3D3A] py-28 sm:py-40 px-5 sm:px-10"
      >
        {/* Floating Parallax Circle+Squircle Motifs */}
        <div
          ref={orb1Ref}
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -top-12 right-[6%] w-72 h-72 rounded-full border border-[#004B47]/15 bg-white/35 backdrop-blur-sm will-change-transform"
        />
        <div
          ref={orb2Ref}
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute bottom-10 left-[4%] w-48 h-48 rounded-[36px] border border-[#0FA8A3]/25 bg-[#E8F3F1]/60 will-change-transform"
        />

        <div className="relative z-10 max-w-[1680px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <div className="lg:col-span-7 space-y-6">
            <Eyebrow>Cara Kerja</Eyebrow>
            <h2
              className="font-editorial font-normal leading-[1.06] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(2.25rem, 4.8vw, 4.35rem)' }}
            >
              <ScrollFillText
                text="Membaca sinyal kapiler wajah tanpa sentuhan, memetakan keseimbangan saraf simpatetik dan parasimpatetik secara instan."
                progress={whatFill}
                readColor="#0A3D3A"
                unreadColor="rgba(10, 61, 58, 0.22)"
              />
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-6 lg:pt-10">
            {WHAT_WE_DO_ITEMS.map((item) => (
              <div key={item.code} className="space-y-3">
                <HairlineRule />
                <div className="flex items-start gap-4 pt-1">
                  <NumberBadge value={item.code} />
                  <div className="space-y-1">
                    <h3 className="font-sans font-semibold text-base text-[#0A3D3A]">{item.title}</h3>
                    <p className="font-sans text-sm text-[#5F7371] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Pinned Statement Sequence (Circle Wipe + Word-Fill Paragraph) */}
      <section
        ref={stmtRef}
        data-nav-theme="light"
        className="relative md:h-[180vh] bg-[#B9C6C3]"
      >
        <div className="md:sticky md:top-0 min-h-[90svh] md:h-[100svh] overflow-hidden flex items-center bg-[#DDEEEC]">
          {/* Expanding White Circle Wipe */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-white transition-[clip-path] duration-75"
            style={{
              clipPath: `circle(${circleRadiusPct}% at 18% 50%)`,
            }}
          />

          <div className="relative z-10 max-w-[1680px] w-full mx-auto px-5 sm:px-10 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden border border-[#004B47]/20">
                <Image
                  src="/hero/pb-glass-spheres.jpg"
                  alt="Visualisasi refraksi cahaya pada kaca frosted teal"
                  fill
                  sizes="320px"
                  className="object-cover"
                  style={{ filter: `blur(${imgBlurPx.toFixed(1)}px)` }}
                />
                <span className="absolute bottom-3 inset-x-0 text-center text-[10px] font-sans tracking-[0.08em] text-white/85">
                  AI GENERATED
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <Eyebrow>Privasi Tanpa Kompromi</Eyebrow>
              <p
                className="font-editorial font-normal leading-[1.12] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.35rem)' }}
              >
                <ScrollFillText
                  text="Setiap frame webcam diproses langsung di memori browser. Tidak ada rekaman wajah yang disimpan, tidak ada unggahan video ke cloud—hanya angka BPM dan HRV yang kamu kendalikan sepenuhnya."
                  progress={stmtProgress}
                  readColor="#0A3D3A"
                  unreadColor="#9AC8C4"
                />
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Pinned 4-Step Pillars (Deep Teal) */}
      <section
        ref={pillarsRef}
        data-nav-theme="dark"
        className="relative md:h-[240vh] bg-[#004B47] text-white"
      >
        <div className="md:sticky md:top-0 min-h-[100svh] md:h-[100svh] flex items-center py-20 px-5 sm:px-10">
          <div className="max-w-[1680px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left: Tab List + Crossfading Heading/Body */}
            <div className="lg:col-span-5 space-y-8">
              <Eyebrow light>Pilar Utama</Eyebrow>

              <div className="flex flex-wrap gap-2">
                {PILLARS.map((p, idx) => (
                  <button
                    key={p.step}
                    type="button"
                    onClick={() => setActivePillar(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-sans transition-all cursor-pointer ${
                      idx === activePillar
                        ? 'bg-white text-[#0A3D3A] font-semibold'
                        : 'border border-white/20 text-white/70 hover:text-white'
                    }`}
                  >
                    {p.step} · {p.tab}
                  </button>
                ))}
              </div>

              <div className="space-y-4 min-h-[190px]">
                <h2
                  className="font-editorial font-normal leading-[1.06] tracking-[-0.02em] text-white"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
                >
                  {currentPillar.title}
                </h2>
                <p className="font-sans text-base sm:text-lg text-white/80 leading-[1.55]">
                  {currentPillar.body}
                </p>
              </div>
            </div>

            {/* Center: Diamond Visual + Clockwise Teal Progress Arc */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
                <svg
                  className="absolute inset-0 w-full h-full -rotate-90"
                  viewBox="0 0 320 320"
                  aria-hidden="true"
                >
                  <circle
                    cx="160"
                    cy="160"
                    r="140"
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="160"
                    cy="160"
                    r="140"
                    fill="none"
                    stroke="#0FA8A3"
                    strokeWidth="3"
                    strokeDasharray={arcCircumference}
                    strokeDashoffset={arcDashOffset}
                    style={{ transition: 'stroke-dashoffset 450ms ease-out' }}
                  />
                </svg>

                <div
                  className="relative w-44 h-44 sm:w-52 sm:h-52 overflow-hidden rounded-[22px] border border-white/30 transition-transform duration-500"
                  style={{ transform: `rotate(${45 + activePillar * 12}deg)` }}
                >
                  <Image
                    src="/hero/pb-glass-spheres.jpg"
                    alt=""
                    fill
                    sizes="220px"
                    className="object-cover"
                    style={{ transform: `rotate(${-(45 + activePillar * 12)}deg) scale(1.35)` }}
                  />
                </div>

                <span className="absolute bottom-3 font-sans text-xs font-medium tracking-[0.12em] text-[#DDEEEC]">
                  {currentPillar.step} / 04
                </span>
              </div>
            </div>

            {/* Right: Pagination Dots */}
            <div className="lg:col-span-2 flex lg:flex-col items-center justify-center gap-3">
              {PILLARS.map((p, idx) => (
                <button
                  key={p.step}
                  type="button"
                  aria-label={`Pilar ${p.step}`}
                  onClick={() => setActivePillar(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === activePillar ? 'bg-[#0FA8A3] scale-125' : 'bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
