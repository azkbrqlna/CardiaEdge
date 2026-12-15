'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { Eyebrow } from './PolpharmaMotifs';

interface StackLayer {
  index: number;
  side: 'left' | 'right';
  tag: string;
  title: string;
  body: string;
  ctaLabel: string;
  href: string;
  revealStart: number;
  revealEnd: number;
}

const STACK_LAYERS: readonly StackLayer[] = [
  {
    index: 0,
    side: 'right',
    tag: 'LAPISAN 01 · ML ENGINE',
    title: 'Model ML Terkalibrasi HRV',
    body: 'K-Means dan Random Forest menganalisis BPM, RMSSD, SDNN, pNN50, serta rasio LF/HF untuk memetakan 4 profil otonom dan Autonomic Stress Score 0–100.',
    ctaLabel: 'Lihat sains & metrik',
    href: '/insights',
    revealStart: 0.16,
    revealEnd: 0.38,
  },
  {
    index: 1,
    side: 'left',
    tag: 'LAPISAN 02 · SENSING',
    title: 'PulseCam rPPG Sensing Engine',
    body: 'Algoritma POS (Plane-Orthogonal-to-Skin) dengan filter bandpass 0.7–3.5 Hz mengekstrak gelombang nadi kapiler dahi dan pipi secara real-time dengan evaluasi SQI.',
    ctaLabel: 'Coba scan 20 detik',
    href: '/scan',
    revealStart: 0.32,
    revealEnd: 0.54,
  },
  {
    index: 2,
    side: 'right',
    tag: 'LAPISAN 03 · PRIVASI LOKAL',
    title: '100% Pemrosesan di Perangkat',
    body: 'MediaPipe Face Mesh berjalan penuh di memori browser Anda tanpa mengunggah frame video ke cloud. Hanya metrik numerik agregat yang diproses.',
    ctaLabel: 'Lihat kontrol privasi',
    href: '/settings',
    revealStart: 0.48,
    revealEnd: 0.7,
  },
  {
    index: 3,
    side: 'left',
    tag: 'LAPISAN 04 · RISET & PEMULIHAN',
    title: 'Berbasis Riset & Biofeedback Napas',
    body: 'Mengacu pada standar HRV Task Force ESC/NASPE dan terhubung ke What-If Simulator, AI Recovery Coach 7 hari, serta Studio Napas 60fps.',
    ctaLabel: 'Buka Studio Napas',
    href: '/breathe',
    revealStart: 0.64,
    revealEnd: 0.86,
  },
] as const;

const CX = 220;
const RX = 162;
const RY = 96;
const BASE_YS = [118, 224, 330, 436] as const;
const STACK_CENTER_Y = 277;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function diamondPoints(cx: number, cy: number, rx = RX, ry = RY): string {
  return `${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`;
}

function bevelPoints(cx: number, cy: number, thickness = 4): string {
  return `${cx - RX},${cy} ${cx},${cy + RY} ${cx + RX},${cy} ${cx + RX},${cy + thickness} ${cx},${cy + RY + thickness} ${cx - RX},${cy + thickness}`;
}

export function IsometricStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const activeIdx = isDesktopViewport ? hoveredIdx : hoveredIdx ?? selectedIdx;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => {
        setReducedMotion(true);
        setProgress(1);
      });
      return () => window.cancelAnimationFrame(id);
    }

    let rafId = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const isDesktop = window.innerWidth >= 1024;
      setIsDesktopViewport(isDesktop);

      if (isDesktop) {
        const scrollable = Math.max(1, sectionRef.current.offsetHeight - vh);
        const entryBias = vh * 0.18;
        const raw = (-rect.top + entryBias) / (scrollable + entryBias);
        setProgress(clamp01(raw));
      } else {
        const raw = (vh * 0.85 - rect.top) / (vh * 0.72);
        setProgress(clamp01(raw));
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

  const explodeT = reducedMotion ? 1 : easeOutCubic(progress / 0.58);
  const spread = 0.12 + explodeT * 0.88;

  const getLayerY = (index: number) => {
    const offsetFromCenter = BASE_YS[index] - STACK_CENTER_Y;
    const spreadY = STACK_CENTER_Y + offsetFromCenter * spread;
    const isLifted = activeIdx === index && explodeT > 0.35;
    return spreadY + (isLifted ? -11 : 0);
  };

  const getCalloutProgress = (layer: StackLayer) => {
    if (reducedMotion) return 1;
    return easeOutCubic((progress - layer.revealStart) / (layer.revealEnd - layer.revealStart));
  };

  const renderCallout = (layer: StackLayer, desktopAlignClass: string) => {
    const reveal = getCalloutProgress(layer);
    const isInteractive = reveal > 0.45;
    const isHighlighted = isInteractive && activeIdx === layer.index;
    const isDimmed = isInteractive && activeIdx !== null && activeIdx !== layer.index;
    const isLeft = layer.side === 'left';
    const slideX = (1 - reveal) * (isLeft ? -22 : 22);

    return (
      <div
        key={layer.index}
        onMouseEnter={() => {
          if (!isInteractive) return;
          setHoveredIdx(layer.index);
          setSelectedIdx(layer.index);
        }}
        onMouseLeave={() => setHoveredIdx(null)}
        onFocus={() => {
          if (!isInteractive) return;
          setHoveredIdx(layer.index);
          setSelectedIdx(layer.index);
        }}
        onBlur={() => setHoveredIdx(null)}
        style={{
          opacity: isDimmed ? 0.52 * reveal : reveal,
          transform: `translate3d(${slideX.toFixed(1)}px, 0, 0)`,
          pointerEvents: isInteractive ? 'auto' : 'none',
        }}
        className={`group relative transition-[opacity] duration-250 ${desktopAlignClass}`}
      >
        {/* Horizontal leader line with animated draw + terminal dot (Desktop) */}
        <div
          aria-hidden="true"
          className={`hidden lg:flex items-center absolute top-3 pointer-events-none ${
            isLeft
              ? 'left-[calc(100%+16px)] w-24 xl:w-32'
              : 'right-[calc(100%+16px)] w-24 xl:w-32 flex-row-reverse'
          }`}
        >
          <span
            style={{
              transform: `scale(${reveal.toFixed(3)})`,
            }}
            className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-300 ${
              isHighlighted
                ? 'bg-[#0D7A74] dark:bg-[#5EEAD4] shadow-[0_0_10px_rgba(15,168,163,0.55)]'
                : 'bg-[#153D3A]/45 dark:bg-white/70'
            }`}
          />
          <span
            style={{
              transform: `scaleX(${reveal.toFixed(3)})`,
              transformOrigin: isLeft ? 'right center' : 'left center',
            }}
            className={`h-px flex-1 transition-colors duration-300 ${
              isHighlighted
                ? 'bg-[#0D7A74]/80 dark:bg-[#5EEAD4]/85'
                : 'bg-[#153D3A]/20 dark:bg-white/25'
            }`}
          />
        </div>

        <div className="space-y-2.5">
          <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#0D6E68] dark:text-[#5EEAD4]/85 font-semibold">
            {layer.tag}
          </div>
          <h3 className="font-sans text-lg sm:text-xl font-semibold tracking-[-0.015em] text-[#153D3A] dark:text-[#F4F4F5] leading-snug">
            {layer.title}
          </h3>
          <p className="font-sans text-sm text-[#46605D] dark:text-[#B7C7C5] leading-[1.6]">
            {layer.body}
          </p>
          <Link
            href={layer.href}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E544F] hover:text-[#083B38] dark:text-[#F4F4F5] dark:hover:text-[#5EEAD4] transition-colors pt-1"
          >
            <span>{layer.ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4 text-[#0D7A74] dark:text-[#5EEAD4]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="arsitektur"
      data-nav-theme="light"
      className="scroll-mt-16 relative lg:h-[240vh] bg-[#E6F1EF] dark:bg-[#091114] text-[#153D3A] dark:text-white border-y border-[#153D3A]/10 dark:border-white/[0.06]"
    >
      <div className="lg:sticky lg:top-0 lg:min-h-[100svh] flex items-center py-14 sm:py-20 lg:py-16 px-4 sm:px-10 overflow-hidden">
        {/* Subtle ambient soft-teal radial depth behind stack */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[540px] sm:h-[540px] rounded-full blur-3xl transition-opacity duration-500"
          style={{
            opacity: 0.16 + explodeT * 0.12,
            background:
              'radial-gradient(circle, rgba(15,168,163,0.38) 0%, rgba(15,83,79,0.14) 48%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto space-y-7 sm:space-y-10 lg:space-y-8">
          {/* Section Heading */}
          <div className="max-w-2xl mx-auto text-center space-y-2.5 sm:space-y-3">
            <div className="flex justify-center">
              <Eyebrow>Arsitektur 4 Lapisan CardiaEdge</Eyebrow>
            </div>
            <h2
              className="font-editorial font-normal leading-[1.1] sm:leading-[1.08] tracking-[-0.02em] text-[#153D3A] dark:text-white"
              style={{ fontSize: 'clamp(1.65rem, 3.4vw, 2.9rem)' }}
            >
              Dari optik kamera ke{' '}
              <span className="italic text-[#0D6E68] dark:text-[#5EEAD4]">pemulihan terukur</span>{' '}
              dalam satu tumpukan.
            </h2>
          </div>

          {/* Desktop 3-Column Architectural Layout + Mobile Stacked Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-6 items-center">
            {/* Left Callouts (Desktop: Layer 1 upper-left & Layer 3 lower-left) */}
            <div className="hidden lg:flex lg:col-span-4 flex-col justify-between h-[520px] py-14 pr-12 xl:pr-16">
              {renderCallout(STACK_LAYERS[1], 'mt-8')}
              {renderCallout(STACK_LAYERS[3], 'mb-2')}
            </div>

            {/* Center: 4-Layer Isometric Diamond Stack */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center relative">
              <div
                className={
                  reducedMotion
                    ? 'w-full max-w-[270px] sm:max-w-[380px] lg:max-w-[410px]'
                    : 'w-full max-w-[270px] sm:max-w-[380px] lg:max-w-[410px] animate-[ceIsoFloat_5.6s_ease-in-out_infinite]'
                }
              >
                <svg
                  viewBox="0 0 440 554"
                  className="w-full h-auto select-none overflow-visible"
                  role="img"
                  aria-label="Diagram arsitektur 4 lapisan isometrik CardiaEdge"
                >
                  <defs>
                    <pattern
                      id="ceIsoTriPattern"
                      width="24"
                      height="21"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M0 21 L12 0 L24 21 Z"
                        fill="rgba(255,255,255,0.045)"
                        stroke="rgba(255,255,255,0.055)"
                        strokeWidth="0.6"
                      />
                      <path d="M12 0 L24 21 L36 0 Z" fill="rgba(94,234,212,0.035)" />
                    </pattern>

                    <clipPath id="ceTopDiamondClip">
                      <polygon points={diamondPoints(CX, BASE_YS[0])} />
                    </clipPath>

                    <linearGradient id="ceSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0" />
                      <stop offset="50%" stopColor="#E6F4F1" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0" />
                    </linearGradient>

                    {/* Layer 0: Deep Botanical Teal Wafer (nyaman di Light & Dark Mode) */}
                    <linearGradient id="ceLayer0Grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#145652" />
                      <stop offset="55%" stopColor="#0E403D" />
                      <stop offset="100%" stopColor="#092B29" />
                    </linearGradient>

                    {/* Layer 1: Luminous frosted sage-mint glass */}
                    <linearGradient id="ceLayer1Grad" x1="10%" y1="15%" x2="90%" y2="85%">
                      <stop offset="0%" stopColor="#9BC7BC" stopOpacity="0.92" />
                      <stop offset="55%" stopColor="#588E83" stopOpacity="0.82" />
                      <stop offset="100%" stopColor="#26544E" stopOpacity="0.90" />
                    </linearGradient>

                    {/* Layer 2: Calm botanical emerald translucent glass */}
                    <linearGradient id="ceLayer2Grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#256D62" stopOpacity="0.84" />
                      <stop offset="55%" stopColor="#144943" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#0D312E" stopOpacity="0.94" />
                    </linearGradient>

                    {/* Layer 3: Soft cool slate-teal foundation */}
                    <linearGradient id="ceLayer3Grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6A7C7E" stopOpacity="0.90" />
                      <stop offset="55%" stopColor="#405154" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#273437" stopOpacity="0.95" />
                    </linearGradient>

                    <filter id="ceActiveGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow
                        dx="0"
                        dy="8"
                        stdDeviation="9"
                        floodColor="#0FA8A3"
                        floodOpacity="0.28"
                      />
                    </filter>
                  </defs>

                  {/* Soft floating ground shadow */}
                  <ellipse
                    cx={CX}
                    cy={STACK_CENTER_Y + (BASE_YS[3] - STACK_CENTER_Y) * spread + 112}
                    rx={124 - explodeT * 14}
                    ry={22}
                    className="fill-[#153D3A]/14 dark:fill-black/45"
                  />

                  {/* Render bottom-to-top (Layer 3 -> Layer 0) */}
                  {[3, 2, 1, 0].map((idx) => {
                    const cy = getLayerY(idx);
                    const isActive =
                      activeIdx === idx || (activeIdx === null && selectedIdx === idx);
                    const isHovered = activeIdx === idx && explodeT > 0.35;
                    const isDimmed = activeIdx !== null && activeIdx !== idx && explodeT > 0.35;

                    const fillUrl =
                      idx === 0
                        ? 'url(#ceLayer0Grad)'
                        : idx === 1
                          ? 'url(#ceLayer1Grad)'
                          : idx === 2
                            ? 'url(#ceLayer2Grad)'
                            : 'url(#ceLayer3Grad)';

                    const strokeColor = isHovered
                      ? '#5EEAD4'
                      : idx === 1
                        ? 'rgba(230, 244, 241, 0.55)'
                        : idx === 2
                          ? 'rgba(130, 224, 210, 0.36)'
                          : 'rgba(255, 255, 255, 0.28)';

                    return (
                      <g
                        key={idx}
                        role="button"
                        tabIndex={0}
                        aria-label={STACK_LAYERS[idx].title}
                        onMouseEnter={() => {
                          setHoveredIdx(idx);
                          setSelectedIdx(idx);
                        }}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onClick={() => setSelectedIdx(idx)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedIdx(idx);
                          }
                        }}
                        style={{
                          transform: `translateY(${(cy - BASE_YS[idx]).toFixed(1)}px)`,
                          transition: 'opacity 250ms ease',
                          opacity: isDimmed ? 0.52 : 1,
                        }}
                        filter={isHovered ? 'url(#ceActiveGlow)' : undefined}
                        className="cursor-pointer outline-none"
                      >
                        <g
                          style={
                            reducedMotion
                              ? undefined
                              : {
                                  animation: `ceIsoPlateWave 4.2s ease-in-out ${(idx * 0.45).toFixed(2)}s infinite`,
                                }
                          }
                        >
                          <polygon
                            points={bevelPoints(CX, BASE_YS[idx], 4)}
                            fill="rgba(11, 35, 34, 0.72)"
                          />

                          <polygon
                            points={diamondPoints(CX, BASE_YS[idx])}
                            fill={fillUrl}
                            stroke={strokeColor}
                            strokeWidth={isHovered ? '1.75' : '1.1'}
                          />

                          {idx === 0 && (
                            <>
                              <polygon
                                points={diamondPoints(CX, BASE_YS[0])}
                                fill="url(#ceIsoTriPattern)"
                              />
                              {!reducedMotion && (
                                <g clipPath="url(#ceTopDiamondClip)">
                                  <g
                                    style={{
                                      animation: 'ceIsoSheen 4.8s ease-in-out infinite',
                                    }}
                                  >
                                    <polygon
                                      points={`${CX - 50},${BASE_YS[0] - RY - 10} ${CX + 50},${BASE_YS[0] - RY - 10} ${CX - 10},${BASE_YS[0] + RY + 10} ${CX - 110},${BASE_YS[0] + RY + 10}`}
                                      fill="url(#ceSheenGrad)"
                                    />
                                  </g>
                                </g>
                              )}
                              <g
                                transform={`translate(${CX}, ${BASE_YS[0]}) matrix(0.86, -0.5, 0.86, 0.5, 0, 0)`}
                              >
                                <circle cx="-72" cy="-2" r="5" fill="#5EEAD4" />
                                <text
                                  x="-58"
                                  y="7"
                                  fill="#F4FAF9"
                                  fontSize="24"
                                  fontWeight="700"
                                  letterSpacing="-0.03em"
                                  fontFamily="var(--font-heading), sans-serif"
                                >
                                  CardiaEdge
                                </text>
                              </g>
                            </>
                          )}

                          {idx === 1 && (
                            <polygon
                              points={`${CX},${BASE_YS[1] - RY} ${CX - RX},${BASE_YS[1]} ${CX},${BASE_YS[1] + 10}`}
                              fill="rgba(255,255,255,0.14)"
                            />
                          )}

                          {idx === 2 && (
                            <>
                              <polygon
                                points={`${CX},${BASE_YS[2] - RY} ${CX + RX},${BASE_YS[2]} ${CX},${BASE_YS[2]}`}
                                fill="rgba(94, 234, 212, 0.10)"
                              />
                              <polygon
                                points={`${CX},${BASE_YS[2] + RY} ${CX - RX},${BASE_YS[2]} ${CX},${BASE_YS[2]}`}
                                fill="rgba(255, 255, 255, 0.08)"
                              />
                            </>
                          )}

                          {isActive && explodeT > 0.45 && (
                            <circle
                              cx={STACK_LAYERS[idx].side === 'right' ? CX + RX - 18 : CX - RX + 18}
                              cy={BASE_YS[idx]}
                              r="3"
                              fill="#5EEAD4"
                            />
                          )}
                        </g>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div
                aria-hidden="true"
                style={{
                  opacity: Math.max(0, 1 - progress * 4.5),
                }}
                className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#0D6E68] dark:text-[#5EEAD4]/85 mt-1 pointer-events-none transition-opacity"
              >
                <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
                <span>Gulir untuk membuka 4 lapisan</span>
              </div>
            </div>

            {/* Right Callouts (Desktop: Layer 0 top-right & Layer 2 lower-right) */}
            <div className="hidden lg:flex lg:col-span-4 flex-col justify-between h-[520px] py-4 pl-12 xl:pl-16">
              {renderCallout(STACK_LAYERS[0], 'mt-0')}
              {renderCallout(STACK_LAYERS[2], 'mb-12')}
            </div>

            {/* Mobile & Tablet Callout List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5 lg:hidden">
              {STACK_LAYERS.map((layer) => {
                const isSelected = selectedIdx === layer.index;
                return (
                  <div
                    key={layer.index}
                    onClick={() => setSelectedIdx(layer.index)}
                    className={`p-4 sm:p-5 rounded-2xl border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-[#F5FAF9] border-[#0D7A74]/50 dark:bg-[#0F2426] dark:border-[#5EEAD4]/55'
                        : 'bg-[#F5FAF9]/65 border-[#153D3A]/12 hover:border-[#153D3A]/25 dark:bg-white/[0.03] dark:border-white/10 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#0D6E68] dark:text-[#5EEAD4] font-semibold">
                      {layer.tag}
                    </div>
                    <h3 className="font-sans text-base font-semibold text-[#153D3A] dark:text-white">
                      {layer.title}
                    </h3>
                    <p className="font-sans text-xs text-[#46605D] dark:text-[#B7C7C5] leading-relaxed">
                      {layer.body}
                    </p>
                    <Link
                      href={layer.href}
                      onClick={(e) => e.stopPropagation()}
                      className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E544F] hover:text-[#083B38] dark:text-white dark:hover:text-[#5EEAD4]"
                    >
                      <span>{layer.ctaLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#0D7A74] dark:text-[#5EEAD4]" aria-hidden="true" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
