'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Camera,
  CameraOff,
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppWorkspaceShell } from '@/components/layout/AppWorkspaceShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { LivePulseChart, type LivePulseChartHandle } from '@/components/scanner/LivePulseChart';
import { DEMO_PRESETS, type DemoPreset } from '@/data/demoPresets';
import { apiClient } from '@/lib/api';
import {
  ACTIVITY_CONTEXTS,
  INPUT_RANGES,
  NON_DIAGNOSTIC_DISCLAIMER,
  RISK_LEVEL_META,
  STORAGE_KEYS,
} from '@/lib/constants';
import { mockAnalyze } from '@/lib/mockApi';
import { sampleSyntheticBvp } from '@/lib/rppg/demoSignals';
import { FaceMeshRoiExtractor } from '@/lib/rppg/faceMesh';
import { computeHrvMetrics } from '@/lib/rppg/hrvMetrics';
import { extractBvpSignal, type RgbSample } from '@/lib/rppg/posSignal';
import { remoteStorage } from '@/lib/storage';
import { useSession } from '@/lib/useSession';
import type {
  ActivityContext,
  ScanMetricsInput,
  ScanMode,
  StoredScan,
  UserBaselineProfile,
} from '@/lib/types';

function applyOnboardingCalibration(
  raw: {
    heart_rate_bpm: number;
    rmssd_ms: number;
    sdnn_ms: number;
    pnn50_pct: number;
    lf_hf_ratio: number;
  },
  profile: UserBaselineProfile | null | undefined,
) {
  if (!profile) return raw;
  const exerciseFactor =
    profile.exercise_frequency === '5+x/minggu'
      ? 1.08
      : profile.exercise_frequency === '3-4x/minggu'
      ? 1.04
      : profile.exercise_frequency === 'Jarang'
      ? 0.94
      : 1.0;
  const ageFactor =
    profile.age_group === '45+' ? 1.06 : profile.age_group === '35-44' ? 1.03 : 1.0;

  const combined = exerciseFactor * ageFactor;
  return {
    heart_rate_bpm: raw.heart_rate_bpm,
    rmssd_ms: Number(Math.max(5, Math.min(150, raw.rmssd_ms * combined)).toFixed(1)),
    sdnn_ms: Number(Math.max(8, Math.min(180, raw.sdnn_ms * combined)).toFixed(1)),
    pnn50_pct: raw.pnn50_pct,
    lf_hf_ratio: Number(Math.max(0.2, Math.min(8.0, raw.lf_hf_ratio / exerciseFactor)).toFixed(2)),
  };
}

const SCAN_DURATION_SEC = 20;

function ScanContent() {
  const { user } = useSession();
  const profileAppliedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chartRef = useRef<LivePulseChartHandle>(null);
  const extractorRef = useRef<FaceMeshRoiExtractor | null>(null);
  const rgbSamplesRef = useRef<RgbSample[]>([]);
  const stabilitySumRef = useRef({ sum: 0, brightness: 0, count: 0 });

  const [mode, setMode] = useState<ScanMode>('camera');
  const [cameraState, setCameraState] = useState<'idle' | 'ready' | 'denied'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showRoi, setShowRoi] = useState(true);
  const [projectorMode, setProjectorMode] = useState(false);

  const [sleepHours, setSleepHours] = useState(7);
  const [caffeineCups, setCaffeineCups] = useState(1);
  const [activityContext, setActivityContext] = useState<ActivityContext>('Kerja/Belajar');
  const [selectedPreset, setSelectedPreset] = useState<DemoPreset>(DEMO_PRESETS[1]);

  const [scanning, setScanning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveBpm, setLiveBpm] = useState<number | null>(null);
  const [liveSqi, setLiveSqi] = useState<number | null>(null);
  const [faceDetected, setFaceDetected] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [previousScan, setPreviousScan] = useState<StoredScan | null>(null);
  const [savedScan, setSavedScan] = useState<StoredScan | null>(null);

  useEffect(() => {
    let active = true;
    remoteStorage
      .getLatestScan()
      .then((prev) => {
        if (active && prev) setPreviousScan(prev);
      })
      .catch(() => {
        // Abaikan jika belum ada scan sebelumnya
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const pref = window.localStorage.getItem(STORAGE_KEYS.showRoi);
        if (pref === 'false') setShowRoi(false);
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }
      if (user?.profile && !profileAppliedRef.current) {
        profileAppliedRef.current = true;
        setSleepHours(user.profile.baseline_sleep_hours);
        setCaffeineCups(user.profile.baseline_caffeine_cups);
        setActivityContext(user.profile.default_activity_context);
      }
    });
  }, [user]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    extractorRef.current?.dispose();
    extractorRef.current = null;
  }, []);

  const startCamera = useCallback(async (isCancelled?: () => boolean) => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      await Promise.resolve();
      if (isCancelled?.()) return;
      setCameraState('denied');
      setCameraError('Browser tidak mendukung akses kamera. Gunakan Simulasi Sinyal Demo di sebelah kanan.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (isCancelled?.()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      const extractor = new FaceMeshRoiExtractor();
      await extractor.init();
      if (isCancelled?.()) {
        extractor.dispose();
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        return;
      }
      extractorRef.current = extractor;
      setCameraError(null);
      setCameraState('ready');
    } catch {
      if (isCancelled?.()) return;
      setCameraState('denied');
      setCameraError('Izin kamera ditolak atau webcam tidak ditemukan. Kamu tetap bisa mencoba Simulasi Sinyal Demo.');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (mode === 'camera') {
      void Promise.resolve().then(() => {
        if (!cancelled) void startCamera(() => cancelled);
      });
    } else {
      stopCamera();
    }
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [mode, startCamera, stopCamera]);

  const finishScan = useCallback(
    async (scanMode: ScanMode, metrics: ScanMetricsInput) => {
      setAnalyzing(true);
      setScanError(null);
      try {
        let result;
        try {
          result = await apiClient.analyze(metrics);
        } catch {
          result = mockAnalyze(metrics);
        }
        const stored = await remoteStorage.saveScan(scanMode, metrics, result);
        setSavedScan(stored);
      } catch (err) {
        setScanError(
          err instanceof Error
            ? err.message
            : 'Gagal menyimpan hasil pemindaian. Silakan coba lagi.',
        );
      } finally {
        setAnalyzing(false);
        setScanning(false);
        if (scanMode === 'camera') {
          stopCamera();
        }
      }
    },
    [stopCamera],
  );

  // Sampling 30 Hz (kamera rPPG atau sinyal demo sintetis) langsung ke Chart.js buffer
  useEffect(() => {
    if (!scanning) return;

    const startTime = performance.now();
    const sampler = window.setInterval(() => {
      const now = performance.now();
      const tSec = (now - startTime) / 1000;

      if (mode === 'demo') {
        const val = sampleSyntheticBvp(selectedPreset, tSec);
        chartRef.current?.pushPoint(val);
        return;
      }

      const video = videoRef.current;
      const extractor = extractorRef.current;
      if (video && extractor) {
        const frame = extractor.extractFrame(video, now);
        if (frame) {
          setFaceDetected(frame.faceDetected);
          rgbSamplesRef.current.push(frame.sample);
          stabilitySumRef.current.sum += frame.stabilityPct;
          stabilitySumRef.current.brightness += frame.brightnessPct;
          stabilitySumRef.current.count += 1;

          // Tampilkan komponen AC hijau ternormalisasi secara real-time di Chart.js
          const recent = rgbSamplesRef.current.slice(-30);
          const meanG = recent.reduce((acc, s) => acc + s.g, 0) / Math.max(1, recent.length);
          const ac = meanG > 0 ? ((frame.sample.g - meanG) / meanG) * 65 : 0;
          chartRef.current?.pushPoint(Math.max(-1.4, Math.min(1.4, ac)));
        }
      }
    }, 33);

    return () => window.clearInterval(sampler);
  }, [scanning, mode, selectedPreset]);

  // Timer 20 detik + estimasi BPM/SQI berkala + finalisasi DSP POS/HRV
  useEffect(() => {
    if (!scanning) return;

    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;

        if (mode === 'demo') {
          setLiveBpm(Math.round(selectedPreset.data.heart_rate_bpm + Math.sin(next * 0.7) * 1.5));
          setLiveSqi(selectedPreset.data.signal_quality);
        } else if (rgbSamplesRef.current.length >= 90) {
          const bvp = extractBvpSignal(rgbSamplesRef.current, 30);
          const cnt = Math.max(1, stabilitySumRef.current.count);
          const hrv = computeHrvMetrics(
            bvp.values,
            bvp.sampleRateHz,
            stabilitySumRef.current.sum / cnt,
            stabilitySumRef.current.brightness / cnt,
          );
          setLiveBpm(hrv.heart_rate_bpm);
          setLiveSqi(hrv.signal_quality);
        }

        if (next >= SCAN_DURATION_SEC) {
          window.clearInterval(interval);
          if (mode === 'demo') {
            void finishScan('demo', { ...selectedPreset.data });
          } else {
            const bvp = extractBvpSignal(rgbSamplesRef.current, 30);
            const cnt = Math.max(1, stabilitySumRef.current.count);
            const hrv = computeHrvMetrics(
              bvp.values,
              bvp.sampleRateHz,
              stabilitySumRef.current.sum / cnt,
              stabilitySumRef.current.brightness / cnt,
            );
            const calibrated = applyOnboardingCalibration(hrv, user?.profile);
            const input: ScanMetricsInput = {
              heart_rate_bpm: calibrated.heart_rate_bpm,
              rmssd_ms: calibrated.rmssd_ms,
              sdnn_ms: calibrated.sdnn_ms,
              pnn50_pct: calibrated.pnn50_pct,
              lf_hf_ratio: calibrated.lf_hf_ratio,
              signal_quality: hrv.signal_quality,
              irregular_rhythm_flag: hrv.irregular_rhythm_flag,
              sleep_hours: sleepHours,
              caffeine_cups: caffeineCups,
              activity_context: activityContext,
            };
            void finishScan('camera', input);
          }
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [scanning, mode, selectedPreset, sleepHours, caffeineCups, activityContext, finishScan, user]);

  const handleStartScan = () => {
    setSavedScan(null);
    setScanError(null);
    setElapsedSec(0);
    rgbSamplesRef.current = [];
    stabilitySumRef.current = { sum: 0, brightness: 0, count: 0 };
    chartRef.current?.reset();
    setLiveBpm(mode === 'demo' ? selectedPreset.data.heart_rate_bpm : null);
    setLiveSqi(mode === 'demo' ? selectedPreset.data.signal_quality : null);
    setScanning(true);
  };

  const handleInstantPreset = async (preset: DemoPreset) => {
    setMode('demo');
    setSelectedPreset(preset);
    setScanning(false);
    setElapsedSec(SCAN_DURATION_SEC);
    setLiveBpm(preset.data.heart_rate_bpm);
    setLiveSqi(preset.data.signal_quality);
    await finishScan('demo', preset.data);
  };

  const toggleRoi = () => {
    const next = !showRoi;
    setShowRoi(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.showRoi, String(next));
    } catch {
      // Abaikan
    }
  };

  const progressPct = Math.min(100, Math.round((elapsedSec / SCAN_DURATION_SEC) * 100));

  return (
    <AppWorkspaceShell
      eyebrow="PulseCam rPPG · Pemindai 20 Detik"
      title={
        <>
          Ukur ritme jantung &amp;{' '}
          <span className="font-editorial italic font-normal text-[#004B47]">
            stres otonom
          </span>{' '}
          tanpa sentuhan.
        </>
      }
      subtitle="Kamera membaca perubahan mikro-warna kulit di dahi dan pipi secara lokal di browser. Tidak ada frame video yang keluar dari perangkatmu."
      headerRight={
        <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F3F1] border border-[#004B47]/15 px-4 py-2 text-xs text-[#004B47] font-medium">
          <ShieldCheck className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />
          <span>Zero-Video-Upload Aktif</span>
        </div>
      }
    >
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-full bg-white border border-[#004B47]/15">
          <button
            type="button"
            onClick={() => {
              setMode('camera');
              setScanning(false);
            }}
            className={`h-10 px-5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
              mode === 'camera'
                ? 'bg-[#004B47] text-white'
                : 'text-[#0A3D3A] hover:bg-[#E8F3F1]'
            }`}
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Kamera Langsung</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('demo');
              setScanning(false);
            }}
            className={`h-10 px-5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
              mode === 'demo'
                ? 'bg-[#004B47] text-white'
                : 'text-[#0A3D3A] hover:bg-[#E8F3F1]'
            }`}
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Simulasi Sinyal Demo</span>
          </button>
        </div>

        {mode === 'camera' && (
          <button
            type="button"
            onClick={toggleRoi}
            className="h-10 px-4 rounded-full bg-white border border-[#004B47]/15 text-xs font-medium text-[#0A3D3A] inline-flex items-center gap-2 hover:bg-[#E8F3F1] cursor-pointer"
          >
            {showRoi ? <Eye className="w-4 h-4 text-[#0FA8A3]" /> : <EyeOff className="w-4 h-4" />}
            <span>{showRoi ? 'Panduan ROI Aktif' : 'Panduan ROI Disembunyikan'}</span>
          </button>
        )}
      </div>

      {/* Main Scanner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Viewport + Live Chart.js PPG Monitor */}
        <div className={projectorMode ? 'lg:col-span-12 space-y-5' : 'lg:col-span-7 space-y-5'}>
          <div className="rounded-3xl bg-[#004B47] text-white p-5 sm:p-6 border border-[#004B47] shadow-sm space-y-5">
            {!projectorMode && (
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#062E2B] border border-white/15 flex items-center justify-center">
                {mode === 'camera' && cameraState !== 'denied' ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover -scale-x-100"
                    />
                    {showRoi && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-44 h-56 sm:w-52 sm:h-64 rounded-[44%] border-2 border-dashed border-[#0FA8A3]/80 flex flex-col items-center justify-between py-6">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#004B47]/80 text-[10px] font-mono text-[#DDEEEC] border border-[#0FA8A3]/40">
                            ROI DAHI
                          </span>
                          <div className="flex items-center justify-between w-full px-4">
                            <span className="px-2 py-0.5 rounded-full bg-[#004B47]/80 text-[10px] font-mono text-[#DDEEEC] border border-[#0FA8A3]/40">
                              PIPI L
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#004B47]/80 text-[10px] font-mono text-[#DDEEEC] border border-[#0FA8A3]/40">
                              PIPI R
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-6 text-center max-w-md space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 mx-auto flex items-center justify-center">
                      {mode === 'demo' ? (
                        <Activity className="w-6 h-6 text-[#0FA8A3]" aria-hidden="true" />
                      ) : (
                        <CameraOff className="w-6 h-6 text-[#FF5A52]" aria-hidden="true" />
                      )}
                    </div>
                    <p className="font-semibold text-base">
                      {mode === 'demo'
                        ? `Preset Aktif: ${selectedPreset.name}`
                        : 'Kamera Tidak Tersedia'}
                    </p>
                    <p className="text-xs text-[#DDEEEC]/80 leading-relaxed">
                      {mode === 'demo'
                        ? selectedPreset.subtitle
                        : cameraError || 'Menunggu izin kamera browser...'}
                    </p>
                  </div>
                )}

                {/* Live Overlay HUD */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#004B47]/85 backdrop-blur-md border border-white/15 text-[11px] font-mono tabular-nums">
                    {scanning
                      ? `MEMINDAI · ${elapsedSec}/${SCAN_DURATION_SEC}s`
                      : analyzing
                      ? 'MENGANALISIS ML...'
                      : 'SIAP MEMINDAI'}
                  </span>
                  <div className="flex items-center gap-2">
                    {liveSqi !== null && (
                      <span className="px-2.5 py-1 rounded-full bg-[#004B47]/85 backdrop-blur-md border border-white/15 text-[11px] font-mono tabular-nums text-[#DDEEEC]">
                        SQI {liveSqi}%
                      </span>
                    )}
                    <span
                      aria-live="polite"
                      className="px-3 py-1 rounded-full bg-[#004B47]/85 backdrop-blur-md border border-white/15 text-xs font-mono tabular-nums text-[#0FA8A3] font-semibold"
                    >
                      {liveBpm ? `${liveBpm} BPM` : '-- BPM'}
                    </span>
                  </div>
                </div>

                {scanning && mode === 'camera' && !faceDetected && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-[#FF5A52] text-white text-xs font-medium">
                    Posisikan wajah di tengah bingkai &amp; pastikan cahaya cukup
                  </div>
                )}
              </div>
            )}

            {/* Chart.js Live BVP Monitor + Mode Proyektor */}
            <LivePulseChart
              ref={chartRef}
              projectorMode={projectorMode}
              onToggleProjector={() => setProjectorMode((p) => !p)}
              scanning={scanning}
              bpm={liveBpm}
            />

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-[#DDEEEC]/70">
                <span>PROGRES PEMINDAIAN</span>
                <span className="tabular-nums">{progressPct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#0FA8A3] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Scan Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={scanning || analyzing || (mode === 'camera' && cameraState === 'denied')}
                onClick={handleStartScan}
                className="h-11 px-6 rounded-full bg-[#FF5A52] text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{scanning ? 'Sedang Memindai...' : 'Mulai Scan 20 Detik'}</span>
              </button>

              {(scanning || savedScan) && (
                <button
                  type="button"
                  onClick={() => {
                    setScanning(false);
                    setElapsedSec(0);
                    setSavedScan(null);
                    chartRef.current?.reset();
                  }}
                  className="h-11 px-5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-white/15 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Open-Canvas Context Form + Instant Demo Presets (tanpa card putih) */}
        {!projectorMode && (
          <div className="lg:col-span-5 lg:border-l lg:border-[#004B47]/12 lg:pl-8 space-y-8">
            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                <NumberBadge value="01" />
                <div>
                  <h2 className="font-editorial font-normal text-2xl text-[#0A3D3A]">
                    Konteks Sebelum Scan
                  </h2>
                  <p className="text-xs text-[#0A3D3A]/70">
                    Membantu model AI membedakan stres otonom dengan efek kafein atau olahraga.
                  </p>
                </div>
              </div>

              {user?.profile && (
                <div className="pl-4 py-1 border-l-2 border-[#0FA8A3] text-xs text-[#0A3D3A] space-y-1">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#004B47] font-semibold">
                    Kalibrasi Profil Onboarding Aktif
                  </div>
                  <p className="leading-relaxed text-[#0A3D3A]/80">
                    Usia <strong>{user.profile.age_group} thn</strong> · Olahraga{' '}
                    <strong>{user.profile.exercise_frequency}</strong> · Fokus{' '}
                    <strong>{user.profile.primary_goal}</strong>.
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label htmlFor="sleep-range">Durasi Tidur Semalam</label>
                    <span className="font-mono tabular-nums text-[#004B47] font-semibold">
                      {sleepHours} jam
                    </span>
                  </div>
                  <input
                    id="sleep-range"
                    type="range"
                    min={INPUT_RANGES.sleep_hours.min}
                    max={INPUT_RANGES.sleep_hours.max}
                    step={INPUT_RANGES.sleep_hours.step}
                    value={sleepHours}
                    onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-full accent-[#0FA8A3]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label htmlFor="caffeine-range">Asupan Kafein Hari Ini</label>
                    <span className="font-mono tabular-nums text-[#004B47] font-semibold">
                      {caffeineCups} cangkir
                    </span>
                  </div>
                  <input
                    id="caffeine-range"
                    type="range"
                    min={INPUT_RANGES.caffeine_cups.min}
                    max={INPUT_RANGES.caffeine_cups.max}
                    step={INPUT_RANGES.caffeine_cups.step}
                    value={caffeineCups}
                    onChange={(e) => setCaffeineCups(Number(e.target.value))}
                    className="w-full accent-[#0FA8A3]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="activity-select" className="block text-xs font-medium">
                    Aktivitas Terakhir
                  </label>
                  <select
                    id="activity-select"
                    value={activityContext}
                    onChange={(e) => setActivityContext(e.target.value as ActivityContext)}
                    className="w-full h-11 px-3 rounded-xl bg-transparent border-b border-[#004B47]/25 text-sm text-[#0A3D3A]"
                  >
                    {ACTIVITY_CONTEXTS.map((ctx) => (
                      <option key={ctx} value={ctx}>
                        {ctx}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Instant Demo Presets */}
            <div className="pt-6 border-t border-[#004B47]/12 space-y-4">
              <div className="flex items-center gap-3.5">
                <NumberBadge value="02" />
                <div>
                  <h2 className="font-editorial font-normal text-2xl text-[#0A3D3A]">
                    Simulasi Sinyal Demo
                  </h2>
                  <p className="text-xs text-[#0A3D3A]/70">
                    Tanpa kamera? Uji langsung 3 profil stres otonom dalam 1 klik.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#004B47]/10 border-y border-[#004B47]/10">
                {DEMO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => void handleInstantPreset(preset)}
                    className={`w-full text-left py-3.5 px-2 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      mode === 'demo' && selectedPreset.id === preset.id
                        ? 'bg-[#0FA8A3]/10'
                        : 'hover:bg-[#004B47]/[0.04]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#0A3D3A]">{preset.name}</div>
                      <div className="text-xs text-[#0A3D3A]/70">{preset.subtitle}</div>
                    </div>
                    <span className="font-mono text-xs tabular-nums px-2.5 py-1 rounded-full bg-[#004B47] text-white shrink-0">
                      {preset.data.heart_rate_bpm} BPM
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error Banner */}
      {scanError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[#FF5A52]/10 border border-[#FF5A52]/30 flex items-center justify-between gap-3 text-xs text-[#991B1B]"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#FF5A52] shrink-0" aria-hidden="true" />
            <span className="font-medium">{scanError}</span>
          </div>
          <button
            type="button"
            onClick={() => setScanError(null)}
            className="text-xs font-semibold underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Open-Canvas Scan Result Summary */}
      {savedScan && (
        <section
          aria-live="polite"
          className="pt-10 border-t border-[#004B47]/15 space-y-6 animate-[editorialReveal_500ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#0FA8A3]" aria-hidden="true" />
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/65">
                  Hasil Pemindaian Tersimpan
                </p>
                <h2 className="font-bold text-xl sm:text-2xl">
                  {savedScan.result.profile_name}
                </h2>
              </div>
            </div>
            <span
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold ${
                RISK_LEVEL_META[savedScan.result.risk_level]?.pillClass ||
                RISK_LEVEL_META.Moderate.pillClass
              }`}
            >
              {RISK_LEVEL_META[savedScan.result.risk_level]?.label || savedScan.result.risk_level}
            </span>
          </div>

          <p className="text-sm text-[#0A3D3A]/85 leading-relaxed">
            {savedScan.result.profile_summary}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#DDEEEC]/55 border border-[#004B47]/10">
              <div className="text-xs text-[#0A3D3A]/70">Skor Stres Otonom</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.result.stress_score}
                <span className="text-xs font-normal text-[#0A3D3A]/60">/100</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#DDEEEC]/55 border border-[#004B47]/10">
              <div className="text-xs text-[#0A3D3A]/70">Denyut Jantung</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.input.heart_rate_bpm}
                <span className="text-xs font-normal text-[#0A3D3A]/60"> BPM</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#DDEEEC]/55 border border-[#004B47]/10">
              <div className="text-xs text-[#0A3D3A]/70">HRV (RMSSD)</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.input.rmssd_ms}
                <span className="text-xs font-normal text-[#0A3D3A]/60"> ms</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#DDEEEC]/55 border border-[#004B47]/10">
              <div className="text-xs text-[#0A3D3A]/70">Kualitas Sinyal</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.input.signal_quality}%
              </div>
            </div>
          </div>

          {previousScan && previousScan.id !== savedScan.id && (
            <div className="py-4 border-y border-[#004B47]/12 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#004B47] font-semibold">
                Perbandingan Dengan Scan Sebelumnya (Before vs After)
              </div>
              <div className="grid grid-cols-3 gap-4 pt-1">
                {(() => {
                  const dStress = Number(
                    (savedScan.result.stress_score - previousScan.result.stress_score).toFixed(1),
                  );
                  const dBpm = Math.round(
                    savedScan.input.heart_rate_bpm - previousScan.input.heart_rate_bpm,
                  );
                  const dRmssd = Number(
                    (savedScan.input.rmssd_ms - previousScan.input.rmssd_ms).toFixed(1),
                  );
                  return (
                    <>
                      <div>
                        <span className="text-[11px] text-[#0A3D3A]/65 block">Perubahan Stres</span>
                        <span
                          className={`font-mono text-lg font-bold tabular-nums ${
                            dStress <= 0 ? 'text-[#0FA8A3]' : 'text-[#FF5A52]'
                          }`}
                        >
                          {dStress > 0 ? `+${dStress}` : dStress} poin
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-[#0A3D3A]/65 block">Perubahan BPM</span>
                        <span
                          className={`font-mono text-lg font-bold tabular-nums ${
                            dBpm <= 0 ? 'text-[#0FA8A3]' : 'text-[#FF5A52]'
                          }`}
                        >
                          {dBpm > 0 ? `+${dBpm}` : dBpm} BPM
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-[#0A3D3A]/65 block">Perubahan RMSSD</span>
                        <span
                          className={`font-mono text-lg font-bold tabular-nums ${
                            dRmssd >= 0 ? 'text-[#0FA8A3]' : 'text-[#FF5A52]'
                          }`}
                        >
                          {dRmssd > 0 ? `+${dRmssd}` : dRmssd} ms
                        </span>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {savedScan.result.show_professional_help && (
            <div className="p-4 rounded-2xl bg-[#FF5A52]/10 border border-[#FF5A52]/30 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FF5A52] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-[#0A3D3A] leading-relaxed">
                <strong>Pola ritme &amp; stres perlu perhatian:</strong> hasil menunjukkan beban otonom
                yang tinggi. Pertimbangkan istirahat cukup dan konsultasi ke tenaga medis bila keluhan
                berlanjut.
              </div>
            </div>
          )}

          <div className="p-3.5 rounded-2xl bg-[#F4F8F7] border border-[#004B47]/12 flex items-start gap-2.5 text-xs text-[#0A3D3A]/75">
            <ShieldCheck className="w-4 h-4 text-[#0FA8A3] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{savedScan.result.disclaimer || NON_DIAGNOSTIC_DISCLAIMER}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="h-11 px-6 rounded-full bg-[#004B47] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#063936] transition-colors"
            >
              <span>Buka Dashboard &amp; Simulator</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/recovery"
              className="h-11 px-6 rounded-full bg-[#FF5A52] text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-105 transition-all"
            >
              <span>Buat Protokol Pemulihan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
    </AppWorkspaceShell>
  );
}

export default function ScanPage() {
  return (
    <RequireAuth>
      <ScanContent />
    </RequireAuth>
  );
}
