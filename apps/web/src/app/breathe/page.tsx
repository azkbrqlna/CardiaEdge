'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  Camera,
  CameraOff,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppWorkspaceShell } from '@/components/layout/AppWorkspaceShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { FaceMeshRoiExtractor } from '@/lib/rppg/faceMesh';
import { computeHrvMetrics } from '@/lib/rppg/hrvMetrics';
import { extractBvpSignal, type RgbSample } from '@/lib/rppg/posSignal';

type BreathingPhaseKind = 'inhale' | 'hold' | 'exhale';

interface BreathingPhase {
  label: string;
  shortLabel: string;
  hint: string;
  seconds: number;
  kind: BreathingPhaseKind;
  fromScale: number;
  toScale: number;
}

interface BreathingProtocol {
  id: string;
  name: string;
  subtitle: string;
  phases: BreathingPhase[];
}

const PROTOCOLS: BreathingProtocol[] = [
  {
    id: 'cyclic-sighing',
    name: 'Cyclic Sighing',
    subtitle: 'Dua kali tarikan napas lewat hidung, lalu hembusan panjang untuk aktivasi vagal cepat.',
    phases: [
      {
        label: 'Tarik Napas 1',
        shortLabel: 'TARIK 1',
        hint: 'Isi paru 70% perlahan lewat hidung',
        seconds: 2.5,
        kind: 'inhale',
        fromScale: 0.56,
        toScale: 0.84,
      },
      {
        label: 'Tarik Napas 2',
        shortLabel: 'TARIK 2',
        hint: 'Hirup tambahan hingga paru penuh',
        seconds: 1.5,
        kind: 'inhale',
        fromScale: 0.84,
        toScale: 1.0,
      },
      {
        label: 'Hembuskan Panjang',
        shortLabel: 'HEMBUS',
        hint: 'Keluarkan napas perlahan dan tuntas lewat mulut',
        seconds: 6,
        kind: 'exhale',
        fromScale: 1.0,
        toScale: 0.56,
      },
    ],
  },
  {
    id: 'box-4444',
    name: 'Box Breathing 4-4-4-4',
    subtitle: 'Ritme seimbang untuk menstabilkan fokus di tengah tekanan kerja atau belajar.',
    phases: [
      {
        label: 'Tarik Napas',
        shortLabel: 'TARIK',
        hint: 'Pelan dan dalam lewat hidung',
        seconds: 4,
        kind: 'inhale',
        fromScale: 0.56,
        toScale: 0.96,
      },
      {
        label: 'Tahan',
        shortLabel: 'TAHAN',
        hint: 'Jaga bahu tetap rileks',
        seconds: 4,
        kind: 'hold',
        fromScale: 0.96,
        toScale: 0.96,
      },
      {
        label: 'Hembuskan',
        shortLabel: 'HEMBUS',
        hint: 'Keluarkan udara secara rata lewat mulut',
        seconds: 4,
        kind: 'exhale',
        fromScale: 0.96,
        toScale: 0.56,
      },
      {
        label: 'Tahan Kosong',
        shortLabel: 'TAHAN',
        hint: 'Diam sejenak sebelum siklus baru',
        seconds: 4,
        kind: 'hold',
        fromScale: 0.56,
        toScale: 0.56,
      },
    ],
  },
  {
    id: '4-7-8',
    name: 'Relaksasi 4-7-8',
    subtitle: 'Memperlambat denyut jantung dan mempersiapkan tubuh sebelum istirahat malam.',
    phases: [
      {
        label: 'Tarik Napas',
        shortLabel: 'TARIK',
        hint: 'Hirup tenang lewat hidung',
        seconds: 4,
        kind: 'inhale',
        fromScale: 0.56,
        toScale: 0.96,
      },
      {
        label: 'Tahan',
        shortLabel: 'TAHAN',
        hint: 'Biarkan detak jantung melambat',
        seconds: 7,
        kind: 'hold',
        fromScale: 0.96,
        toScale: 0.96,
      },
      {
        label: 'Hembuskan',
        shortLabel: 'HEMBUS',
        hint: 'Lepaskan seluruh ketegangan perlahan',
        seconds: 8,
        kind: 'exhale',
        fromScale: 0.96,
        toScale: 0.56,
      },
    ],
  },
  {
    id: 'coherent-55',
    name: 'Coherent Breathing 5-5',
    subtitle: 'Ritme 6 napas/menit tanpa tahan napas untuk menyelaraskan detak jantung dan HRV.',
    phases: [
      {
        label: 'Tarik Napas',
        shortLabel: 'TARIK',
        hint: 'Hirup perlahan lewat hidung hingga perut mengembang lembut',
        seconds: 5,
        kind: 'inhale',
        fromScale: 0.56,
        toScale: 0.96,
      },
      {
        label: 'Hembuskan',
        shortLabel: 'HEMBUS',
        hint: 'Keluarkan napas stabil dan halus tanpa dipaksakan',
        seconds: 5,
        kind: 'exhale',
        fromScale: 0.96,
        toScale: 0.56,
      },
    ],
  },
];

function playGentleChime(enabled: boolean, volume: number) {
  if (!enabled || volume <= 0 || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 432;
    const peakGain = Math.max(0.005, Math.min(0.15, volume * 0.12));
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Abaikan jika audio diblokir browser
  }
}

function BreatheContent() {
  const [selectedId, setSelectedId] = useState(PROTOCOLS[0].id);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  // Pantau Nadi Live (opsional via kamera)
  const [livePulseOn, setLivePulseOn] = useState(false);
  const [liveBpm, setLiveBpm] = useState<number | null>(null);
  const [pulseError, setPulseError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const extractorRef = useRef<FaceMeshRoiExtractor | null>(null);
  const samplesRef = useRef<RgbSample[]>([]);

  const lastTickRef = useRef<number | null>(null);
  const lastPhaseIndexRef = useRef<number>(-1);

  useEffect(() => {
    Promise.resolve().then(() => {
      if (typeof window === 'undefined') return;
      if (window.matchMedia) {
        setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      }
      const requested = new URLSearchParams(window.location.search).get('protocol');
      if (requested && PROTOCOLS.some((p) => p.id === requested)) {
        setSelectedId(requested);
      }
    });
  }, []);

  const stopLivePulse = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    extractorRef.current?.dispose();
    extractorRef.current = null;
    samplesRef.current = [];
  }, []);

  useEffect(() => {
    if (!livePulseOn) {
      stopLivePulse();
      return;
    }

    let cancelled = false;
    let samplerId: number | null = null;
    let bpmId: number | null = null;

    const startPulseMonitor = async () => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setPulseError('Browser tidak mendukung akses kamera.');
        setLivePulseOn(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        const extractor = new FaceMeshRoiExtractor();
        await extractor.init();
        extractorRef.current = extractor;
        setPulseError(null);

        samplerId = window.setInterval(() => {
          const video = videoRef.current;
          const ext = extractorRef.current;
          if (!video || !ext) return;
          const frame = ext.extractFrame(video, performance.now());
          if (frame) {
            samplesRef.current.push(frame.sample);
            if (samplesRef.current.length > 450) {
              samplesRef.current.shift();
            }
          }
        }, 33);

        bpmId = window.setInterval(() => {
          if (samplesRef.current.length >= 90) {
            const bvp = extractBvpSignal(samplesRef.current, 30);
            const metrics = computeHrvMetrics(bvp.values, bvp.sampleRateHz);
            setLiveBpm(metrics.heart_rate_bpm);
          }
        }, 1500);
      } catch {
        if (!cancelled) {
          setPulseError('Izin kamera ditolak atau webcam tidak tersedia.');
          setLivePulseOn(false);
        }
      }
    };

    void startPulseMonitor();

    return () => {
      cancelled = true;
      if (samplerId !== null) window.clearInterval(samplerId);
      if (bpmId !== null) window.clearInterval(bpmId);
      stopLivePulse();
    };
  }, [livePulseOn, stopLivePulse]);

  const protocol = useMemo(
    () => PROTOCOLS.find((p) => p.id === selectedId) || PROTOCOLS[0],
    [selectedId],
  );

  const totalCycleSec = useMemo(
    () => protocol.phases.reduce((acc, p) => acc + p.seconds, 0),
    [protocol],
  );

  useEffect(() => {
    if (!running) {
      lastTickRef.current = null;
      return;
    }

    let rafId: number;
    const tick = (now: number) => {
      if (lastTickRef.current !== null) {
        const delta = now - lastTickRef.current;
        setElapsedMs((prev) => prev + delta);
      }
      lastTickRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running]);

  const totalSec = elapsedMs / 1000;
  const cycleCount = Math.floor(totalSec / totalCycleSec);
  const secInCycle = totalSec % totalCycleSec;

  let acc = 0;
  let activePhaseIdx = 0;
  let phaseElapsedSec = 0;
  let phaseRemainingSec = protocol.phases[0].seconds;
  for (let i = 0; i < protocol.phases.length; i++) {
    const p = protocol.phases[i];
    if (secInCycle < acc + p.seconds) {
      activePhaseIdx = i;
      phaseElapsedSec = Math.max(0, secInCycle - acc);
      phaseRemainingSec = Math.max(0, acc + p.seconds - secInCycle);
      break;
    }
    acc += p.seconds;
  }

  useEffect(() => {
    if (!running) {
      lastPhaseIndexRef.current = -1;
      return;
    }
    if (lastPhaseIndexRef.current !== activePhaseIdx) {
      lastPhaseIndexRef.current = activePhaseIdx;
      playGentleChime(soundOn, volume);
    }
  }, [activePhaseIdx, running, soundOn, volume]);

  const activePhase = protocol.phases[activePhaseIdx];
  const hasStarted = running || elapsedMs > 0;
  const phaseProgress = Math.max(0, Math.min(1, phaseElapsedSec / Math.max(0.1, activePhase.seconds)));
  // Interpolasi sinusoidal halus yang mengikuti seluruh durasi fase tarik/tahan/hembus secara presisi
  const easedProgress = 0.5 - 0.5 * Math.cos(Math.PI * phaseProgress);
  const breathScale =
    !hasStarted || reducedMotion
      ? 0.56
      : activePhase.fromScale + (activePhase.toScale - activePhase.fromScale) * easedProgress;

  const pacerRingRadius = 116;
  const pacerRingCircumference = 2 * Math.PI * pacerRingRadius;
  const pacerStrokeColor =
    activePhase.kind === 'inhale'
      ? '#5EEAD4'
      : activePhase.kind === 'hold'
      ? '#DDEEEC'
      : '#0FA8A3';

  const handleSelectProtocol = (id: string) => {
    setSelectedId(id);
    setRunning(false);
    setElapsedMs(0);
  };

  const formattedTotal = `${String(Math.floor(totalSec / 60)).padStart(2, '0')}:${String(
    Math.floor(totalSec % 60),
  ).padStart(2, '0')}`;

  return (
    <AppWorkspaceShell
      eyebrow="Studio Napas · Regulasi Saraf Vagus"
      title={
        <>
          Panduan{' '}
          <span className="font-editorial italic font-normal text-[#004B47]">
            pernapasan terstruktur
          </span>{' '}
          untuk pemulihan cepat.
        </>
      }
      subtitle="Pilih pola napas berbasis riset untuk menurunkan dominasi simpatetik dalam hitungan menit."
      headerRight={
        <Link
          href="/recovery"
          className="w-full md:w-auto min-h-[44px] px-5 rounded-full bg-[#004B47] text-white text-xs font-medium inline-flex items-center justify-center gap-2 hover:bg-[#063936] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Pemulihan</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Breathing Pacer */}
        <div className="lg:col-span-7 rounded-3xl bg-[#004B47] text-white p-5 sm:p-10 flex flex-col items-center text-center space-y-5 sm:space-y-7">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#DDEEEC]/80">
            <span className="tabular-nums">SIKLUS #{cycleCount + (running ? 1 : 0)}</span>
            {livePulseOn && (
              <span
                aria-live="polite"
                className="px-3 py-1 rounded-full bg-white/10 border border-[#5EEAD4]/50 text-[#5EEAD4] font-semibold inline-flex items-center gap-1.5"
              >
                <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{liveBpm ? `${liveBpm} BPM` : 'Mengukur...'}</span>
              </span>
            )}
            <span className="tabular-nums">DURASI {formattedTotal}</span>
          </div>

          {/* Animated Pacer Ring (sinkron 60fps dengan durasi tarik/tahan/hembus, hormati prefers-reduced-motion) */}
          <div className="relative w-56 h-56 sm:w-72 sm:h-72 flex items-center justify-center">
            {/* Outer Phase Progress SVG Ring */}
            <svg
              viewBox="0 0 256 256"
              className="absolute inset-0 w-full h-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="128"
                cy="128"
                r={pacerRingRadius}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="3"
              />
              {hasStarted && (
                <circle
                  cx="128"
                  cy="128"
                  r={pacerRingRadius}
                  fill="none"
                  stroke={pacerStrokeColor}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={pacerRingCircumference}
                  strokeDashoffset={pacerRingCircumference * (1 - phaseProgress)}
                />
              )}
            </svg>

            {/* Smoothly Scaling Breathing Orb (terpisah dari teks agar teks tidak ikut membesar/kabur) */}
            <div
              aria-hidden="true"
              className="absolute inset-5 rounded-full border-2 will-change-transform"
              style={{
                transform: `scale(${breathScale.toFixed(4)})`,
                borderColor: hasStarted ? pacerStrokeColor : 'rgba(94, 234, 212, 0.45)',
                backgroundColor:
                  activePhase.kind === 'inhale'
                    ? 'rgba(94, 234, 212, 0.22)'
                    : activePhase.kind === 'hold'
                    ? 'rgba(221, 238, 236, 0.16)'
                    : 'rgba(15, 168, 163, 0.18)',
              }}
            />

            {/* Crisp Unscaled Center Timer Core */}
            <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#004B47]/95 border border-white/20 flex flex-col items-center justify-center p-3">
              <span
                aria-live="polite"
                className="font-mono text-2xl font-bold tabular-nums text-white leading-none"
              >
                {hasStarted ? `${phaseRemainingSec.toFixed(1)}s` : 'Siap'}
              </span>
              {hasStarted && (
                <span className="mt-1.5 text-[10px] font-mono uppercase tracking-[0.14em] text-[#5EEAD4]">
                  {activePhase.shortLabel}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5 min-h-[56px]">
            <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-white">
              {hasStarted ? activePhase.label : protocol.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#DDEEEC]/80">
              {hasStarted ? activePhase.hint : 'Tekan Mulai untuk mengikuti ritme lingkaran.'}
            </p>
          </div>

          <div className="w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="min-h-[44px] px-7 rounded-full bg-[#C9382E] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:brightness-105 cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{running ? 'Jeda' : 'Mulai'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsedMs(0);
              }}
              className="min-h-[44px] px-5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-white/15 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Matikan suara transisi' : 'Nyalakan suara transisi'}
              className="min-h-[44px] min-w-[44px] rounded-full bg-white/10 border border-white/20 text-white inline-flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-[#0FA8A3]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setLiveBpm(null);
                setLivePulseOn((p) => !p);
              }}
              className={`min-h-[44px] px-4 rounded-full border text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                livePulseOn
                  ? 'bg-[#0FA8A3] text-[#004B47] border-[#0FA8A3]'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/15'
              }`}
            >
              {livePulseOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
              <span>{livePulseOn ? 'Nadi Live Aktif' : 'Pantau Nadi Live'}</span>
            </button>
          </div>

          {/* Volume Slider when sound is enabled */}
          {soundOn && (
            <div className="w-full max-w-xs flex items-center gap-3 text-xs text-[#DDEEEC]/80">
              <label htmlFor="breathe-volume" className="shrink-0">
                Volume
              </label>
              <input
                id="breathe-volume"
                type="range"
                min={0.1}
                max={1}
                step={0.1}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-[#0FA8A3]"
              />
            </div>
          )}

          {pulseError && <p className="text-xs text-[#FF5A52]">{pulseError}</p>}

          {/* Video tersembunyi untuk pemantauan nadi live opsional */}
          <video ref={videoRef} autoPlay playsInline muted className="hidden" />
        </div>

        {/* Right: Open-Canvas Protocol Selector (tanpa card putih) */}
        <div className="lg:col-span-5 lg:border-l lg:border-[#004B47]/12 lg:pl-8 space-y-5">
          <div className="flex items-center gap-3.5">
            <NumberBadge value="01" />
            <div>
              <h2 className="font-editorial font-normal text-2xl text-[#0A3D3A]">
                Pilih Pola Pernapasan
              </h2>
              <p className="text-xs text-[#0A3D3A]/70">
                Sesuaikan dengan kondisi stresmu saat ini.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#004B47]/10 border-y border-[#004B47]/10">
            {PROTOCOLS.map((p) => {
              const active = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProtocol(p.id)}
                  className={`w-full text-left py-4 px-3 transition-colors cursor-pointer space-y-1.5 ${
                    active ? 'bg-[#0FA8A3]/10' : 'hover:bg-[#004B47]/[0.04]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#0A3D3A]">{p.name}</span>
                    <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#004B47] text-white shrink-0">
                      {p.phases.map((ph) => ph.seconds).join('-')}s
                    </span>
                  </div>
                  <p className="text-xs text-[#0A3D3A]/70 leading-relaxed">{p.subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* CTA Uji Dampak Napas (Before vs After Biofeedback) */}
          <div className="pt-4 space-y-2.5">
            <p className="text-xs text-[#0A3D3A]/70 leading-relaxed">
              Selesai latihan 1–2 menit? Ukur ulang denyut nadi &amp; HRV untuk melihat dampak
              langsung latihan napasmu dibanding scan sebelumnya.
            </p>
            <Link
              href="/scan?compare=1"
              className="w-full h-11 px-5 rounded-full bg-[#C9382E] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all"
            >
              <Activity className="w-4 h-4" aria-hidden="true" />
              <span>Uji Dampak Napas (Scan Ulang)</span>
            </Link>
          </div>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}

export default function BreathePage() {
  return (
    <RequireAuth>
      <BreatheContent />
    </RequireAuth>
  );
}
