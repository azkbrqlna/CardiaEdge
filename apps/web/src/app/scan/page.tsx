'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Eye,
  EyeOff,
  PauseCircle,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppWorkspaceShell } from '@/components/layout/AppWorkspaceShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { LivePulseChart, type LivePulseChartHandle } from '@/components/scanner/LivePulseChart';
import { apiClient } from '@/lib/api';
import {
  ACTIVITY_CONTEXTS,
  INPUT_RANGES,
  STORAGE_KEYS,
} from '@/lib/constants';
import { mockAnalyze } from '@/lib/mockApi';
import {
  FaceMeshRoiExtractor,
  type FaceRoiPolygons,
  type Point2D,
} from '@/lib/rppg/faceMesh';
import { computeHrvMetrics } from '@/lib/rppg/hrvMetrics';
import { extractBvpSignal, type RgbSample } from '@/lib/rppg/posSignal';
import { remoteStorage } from '@/lib/storage';
import { useSession } from '@/lib/useSession';
import type {
  ActivityContext,
  ScanMetricsInput,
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

/**
 * Menggambar masking poligon dahi & kedua pipi yang presisi mengikuti object-cover video mirror.
 */
function drawRoiMasks(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  polygons: FaceRoiPolygons | null,
  scanning: boolean,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  if (cw === 0 || ch === 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);

  if (!polygons || video.videoWidth === 0 || video.videoHeight === 0) return;

  // Hitung transformasi object-cover agar koordinat landmark cocok 1:1 dengan tampilan video
  const videoAspect = video.videoWidth / video.videoHeight;
  const boxAspect = cw / ch;
  let renderW = cw;
  let renderH = ch;
  let offsetX = 0;
  let offsetY = 0;

  if (videoAspect > boxAspect) {
    renderH = ch;
    renderW = ch * videoAspect;
    offsetX = (cw - renderW) / 2;
  } else {
    renderW = cw;
    renderH = cw / videoAspect;
    offsetY = (ch - renderH) / 2;
  }

  // Video di-mirror (-scale-x-100), jadi x di layar = 1 - pt.x
  const toScreen = (pt: Point2D) => ({
    x: offsetX + (1 - pt.x) * renderW,
    y: offsetY + pt.y * renderH,
  });

  const drawRegion = (pts: Point2D[], label: string) => {
    if (pts.length < 3) return;
    const mapped = pts.map(toScreen);

    ctx.beginPath();
    ctx.moveTo(mapped[0].x, mapped[0].y);
    for (let i = 1; i < mapped.length; i++) {
      ctx.lineTo(mapped[i].x, mapped[i].y);
    }
    ctx.closePath();

    // Fill mask semi-transparan agar area kulit yang diukur terlihat jelas
    ctx.fillStyle = scanning ? 'rgba(15, 168, 163, 0.34)' : 'rgba(15, 168, 163, 0.22)';
    ctx.fill();

    // Garis kontur rapi
    ctx.strokeStyle = scanning ? '#2DD4BF' : 'rgba(45, 212, 191, 0.85)';
    ctx.lineWidth = scanning ? 2 : 1.5;
    ctx.stroke();

    // Titik centroid untuk label kecil yang tidak terbalik
    let cx = 0;
    let cy = 0;
    for (const p of mapped) {
      cx += p.x;
      cy += p.y;
    }
    cx /= mapped.length;
    cy /= mapped.length;

    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textW = ctx.measureText(label).width;
    const padX = 6;
    const pillH = 16;

    ctx.fillStyle = 'rgba(0, 75, 71, 0.82)';
    ctx.beginPath();
    ctx.roundRect(cx - textW / 2 - padX, cy - pillH / 2, textW + padX * 2, pillH, 8);
    ctx.fill();

    ctx.fillStyle = '#DDEEEC';
    ctx.fillText(label, cx, cy + 0.5);
  };

  drawRegion(polygons.forehead, 'DAHI');
  drawRegion(polygons.leftCheek, 'PIPI KIRI');
  drawRegion(polygons.rightCheek, 'PIPI KANAN');
}

const SCAN_DURATION_SEC = 20;

const RISK_PILL: Record<string, { label: string; cls: string }> = {
  Low: { label: 'Rendah · Stabil', cls: 'bg-[#0FA8A3]/15 text-[#0A3D3A] border-[#0FA8A3]/40' },
  Moderate: { label: 'Sedang · Adaptif', cls: 'bg-amber-500/15 text-amber-900 border-amber-500/40' },
  High: { label: 'Tinggi · Waspada', cls: 'bg-orange-500/15 text-orange-900 border-orange-500/40' },
  Severe: { label: 'Perlu Perhatian', cls: 'bg-[#FF5A52]/15 text-[#991B1B] border-[#FF5A52]/40' },
};

function ScanContent() {
  const { user } = useSession();
  const profileAppliedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chartRef = useRef<LivePulseChartHandle>(null);
  const extractorRef = useRef<FaceMeshRoiExtractor | null>(null);
  const rgbSamplesRef = useRef<RgbSample[]>([]);
  const stabilitySumRef = useRef({ sum: 0, brightness: 0, count: 0 });
  const faceDetectedRef = useRef(false);
  const scanningRef = useRef(false);
  const showRoiRef = useRef(true);

  const [cameraState, setCameraState] = useState<'idle' | 'ready' | 'denied'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showRoi, setShowRoi] = useState(true);
  const [projectorMode, setProjectorMode] = useState(false);

  const [sleepHours, setSleepHours] = useState(7);
  const [caffeineCups, setCaffeineCups] = useState(1);
  const [activityContext, setActivityContext] = useState<ActivityContext>('Kerja/Belajar');

  const [scanning, setScanning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveBpm, setLiveBpm] = useState<number | null>(null);
  const [liveSqi, setLiveSqi] = useState<number | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [previousScan, setPreviousScan] = useState<StoredScan | null>(null);
  const [savedScan, setSavedScan] = useState<StoredScan | null>(null);

  useEffect(() => {
    scanningRef.current = scanning;
  }, [scanning]);

  useEffect(() => {
    showRoiRef.current = showRoi;
    if (!showRoi && overlayCanvasRef.current) {
      const ctx = overlayCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
    }
  }, [showRoi]);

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
    if (overlayCanvasRef.current) {
      const ctx = overlayCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
    }
    extractorRef.current?.dispose();
    extractorRef.current = null;
  }, []);

  const startCamera = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      await Promise.resolve();
      setCameraState('denied');
      setCameraError('Browser tidak mendukung akses kamera. Gunakan Chrome/Edge terbaru di HTTPS atau localhost.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      const extractor = new FaceMeshRoiExtractor();
      await extractor.init();
      extractorRef.current = extractor;
      setCameraError(null);
      setCameraState('ready');
    } catch {
      setCameraState('denied');
      setCameraError(
        'Izin kamera ditolak atau webcam tidak ditemukan. Izinkan akses kamera pada browser lalu coba lagi.',
      );
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => startCamera());
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const finishScan = useCallback(
    async (metrics: ScanMetricsInput) => {
      setAnalyzing(true);
      try {
        let result;
        try {
          result = await apiClient.analyze(metrics);
        } catch {
          result = mockAnalyze(metrics);
        }
        const stored = await remoteStorage.saveScan('camera', metrics, result);
        setSavedScan(stored);
      } finally {
        setAnalyzing(false);
        setScanning(false);
        stopCamera();
        setCameraState('idle');
      }
    },
    [stopCamera],
  );

  // Live 30 Hz face tracking + ROI masking (aktif sejak preview kamera sampai selesai scan)
  useEffect(() => {
    if (cameraState !== 'ready') return;

    const sampler = window.setInterval(() => {
      const video = videoRef.current;
      const extractor = extractorRef.current;
      if (!video || !extractor) return;

      const now = performance.now();
      const frame = extractor.extractFrame(video, now);
      if (!frame) return;

      faceDetectedRef.current = frame.faceDetected;
      setFaceDetected(frame.faceDetected);

      // Gambar masking poligon dahi & pipi live di atas video
      if (overlayCanvasRef.current && showRoiRef.current) {
        drawRoiMasks(
          overlayCanvasRef.current,
          video,
          frame.faceDetected ? frame.polygons : null,
          scanningRef.current,
        );
      }

      // Hanya rekam sampel RGB jika sedang memindai DAN wajah terdeteksi (auto-pause bila wajah hilang)
      if (scanningRef.current && frame.faceDetected) {
        rgbSamplesRef.current.push(frame.sample);
        stabilitySumRef.current.sum += frame.stabilityPct;
        stabilitySumRef.current.brightness += frame.brightnessPct;
        stabilitySumRef.current.count += 1;

        const recent = rgbSamplesRef.current.slice(-30);
        const meanG = recent.reduce((acc, s) => acc + s.g, 0) / Math.max(1, recent.length);
        const ac = meanG > 0 ? ((frame.sample.g - meanG) / meanG) * 65 : 0;
        chartRef.current?.pushPoint(Math.max(-1.4, Math.min(1.4, ac)));
      }
    }, 33);

    return () => window.clearInterval(sampler);
  }, [cameraState]);

  // Timer 20 detik dengan auto-pause saat wajah tidak terdeteksi & auto-resume saat wajah kembali
  useEffect(() => {
    if (!scanning) return;

    const interval = window.setInterval(() => {
      // Auto-pause: jangan tambah hitungan detik jika wajah tidak terdeteksi
      if (!faceDetectedRef.current) {
        return;
      }

      setElapsedSec((prev) => {
        const next = prev + 1;

        if (rgbSamplesRef.current.length >= 90) {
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
          void finishScan(input);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [scanning, sleepHours, caffeineCups, activityContext, finishScan, user]);

  const handleStartScan = async () => {
    setSavedScan(null);
    setElapsedSec(0);
    rgbSamplesRef.current = [];
    stabilitySumRef.current = { sum: 0, brightness: 0, count: 0 };
    chartRef.current?.reset();
    setLiveBpm(null);
    setLiveSqi(null);

    if (cameraState !== 'ready' || !streamRef.current) {
      await startCamera();
    }
    setScanning(true);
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
  const isAutoPaused = scanning && !faceDetected;

  return (
    <AppWorkspaceShell
      eyebrow="PulseCam rPPG · Pemindai Kamera 20 Detik"
      title={
        <>
          Ukur ritme jantung &amp;{' '}
          <span className="font-editorial italic font-normal text-[#004B47]">
            stres otonom
          </span>{' '}
          tanpa sentuhan.
        </>
      }
      subtitle="Kamera mendeteksi dan memasking area dahi serta kedua pipi secara real-time di browser. Jika wajah keluar dari bingkai, pemindaian otomatis terjeda hingga wajah kembali terdeteksi."
      headerRight={
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleRoi}
            className="h-10 px-4 rounded-full bg-white border border-[#004B47]/15 text-xs font-medium text-[#0A3D3A] inline-flex items-center gap-2 hover:bg-[#E8F3F1] cursor-pointer"
          >
            {showRoi ? <Eye className="w-4 h-4 text-[#0FA8A3]" /> : <EyeOff className="w-4 h-4" />}
            <span>{showRoi ? 'Masking ROI Aktif' : 'Masking ROI Disembunyikan'}</span>
          </button>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F3F1] border border-[#004B47]/15 px-4 py-2 text-xs text-[#004B47] font-medium">
            <ShieldCheck className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />
            <span>Zero-Video-Upload</span>
          </div>
        </div>
      }
    >
      {/* Main Scanner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Camera Viewport with Live Polygon Mask + Chart.js Monitor */}
        <div className={projectorMode ? 'lg:col-span-12 space-y-5' : 'lg:col-span-7 space-y-5'}>
          <div className="rounded-3xl bg-[#004B47] text-white p-5 sm:p-6 space-y-5">
            {!projectorMode && (
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#062E2B] border border-white/15 flex items-center justify-center">
                {cameraState === 'denied' ? (
                  <div className="p-6 text-center max-w-md space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 mx-auto flex items-center justify-center">
                      <CameraOff className="w-6 h-6 text-[#FF5A52]" aria-hidden="true" />
                    </div>
                    <p className="font-semibold text-base">Kamera Tidak Tersedia</p>
                    <p className="text-xs text-[#DDEEEC]/80 leading-relaxed">{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => void startCamera()}
                      className="h-10 px-5 rounded-full bg-[#0FA8A3] text-[#004B47] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" aria-hidden="true" />
                      <span>Coba Akses Kamera Lagi</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover -scale-x-100"
                    />
                    {/* Live Anatomical ROI Masking Canvas (Dahi & Kedua Pipi) */}
                    <canvas
                      ref={overlayCanvasRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full"
                    />

                    {/* Scan Complete Checkmark Overlay */}
                    {savedScan && !scanning && !analyzing && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="absolute inset-0 z-10 bg-[#062E2B]/95 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-4 animate-[editorialReveal_420ms_cubic-bezier(0.22,1,0.36,1)_both]"
                      >
                        <div className="w-20 h-20 flex items-center justify-center">
                          <svg
                            viewBox="0 0 80 80"
                            className="w-full h-full"
                            aria-hidden="true"
                          >
                            <circle
                              cx="40"
                              cy="40"
                              r="34"
                              fill="rgba(15, 168, 163, 0.14)"
                              stroke="#5EEAD4"
                              strokeWidth="3"
                              pathLength={100}
                              strokeDasharray="100"
                              style={{
                                animation:
                                  'cardiaCheckRing 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                              }}
                            />
                            <path
                              d="M 25 41 L 35 51 L 56 30"
                              fill="none"
                              stroke="#5EEAD4"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              pathLength={100}
                              strokeDasharray="100"
                              strokeDashoffset={100}
                              style={{
                                animation:
                                  'cardiaCheckDraw 420ms cubic-bezier(0.22, 1, 0.36, 1) 240ms forwards',
                              }}
                            />
                          </svg>
                        </div>

                        <div className="space-y-1">
                          <p className="font-editorial text-2xl sm:text-3xl text-white">
                            Pemindaian Selesai
                          </p>
                          <p className="text-xs font-mono text-[#5EEAD4] tabular-nums">
                            {savedScan.result.profile_name} · {savedScan.input.heart_rate_bpm} BPM ·
                            RMSSD {savedScan.input.rmssd_ms} ms
                          </p>
                        </div>

                        <p className="text-xs text-[#DDEEEC]/75 max-w-xs leading-relaxed">
                          Kamera dimatikan otomatis demi privasi. Lihat detail hasil di bawah atau
                          lanjut ke Dashboard.
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* Live Overlay HUD */}
                <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                  <span
                    className={`px-3 py-1 rounded-full backdrop-blur-md border text-[11px] font-mono tabular-nums inline-flex items-center gap-1.5 ${
                      isAutoPaused
                        ? 'bg-[#C9382E]/95 border-[#C9382E] text-white'
                        : savedScan && !scanning && !analyzing
                        ? 'bg-[#0FA8A3]/25 border-[#5EEAD4]/50 text-[#5EEAD4]'
                        : 'bg-[#004B47]/85 border-white/15 text-white'
                    }`}
                  >
                    {isAutoPaused ? (
                      <>
                        <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>JEDA OTOMATIS · {elapsedSec}/{SCAN_DURATION_SEC}s</span>
                      </>
                    ) : scanning ? (
                      <span>MEMINDAI · {elapsedSec}/{SCAN_DURATION_SEC}s</span>
                    ) : analyzing ? (
                      <span>MENGANALISIS ML...</span>
                    ) : savedScan ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>PEMINDAIAN SELESAI</span>
                      </>
                    ) : faceDetected ? (
                      <span>WAJAH TERKUNCI · SIAP</span>
                    ) : (
                      <span>MENCARI WAJAH...</span>
                    )}
                  </span>

                  <div className="flex items-center gap-2">
                    {liveSqi !== null && (
                      <span className="px-2.5 py-1 rounded-full bg-[#004B47]/85 backdrop-blur-md border border-white/15 text-[11px] font-mono tabular-nums text-[#DDEEEC]">
                        SQI {liveSqi}%
                      </span>
                    )}
                    <span
                      aria-live="polite"
                      className="px-3 py-1 rounded-full bg-[#004B47]/85 backdrop-blur-md border border-white/15 text-xs font-mono tabular-nums text-[#5EEAD4] font-semibold"
                    >
                      {liveBpm ? `${liveBpm} BPM` : '-- BPM'}
                    </span>
                  </div>
                </div>

                {/* Auto-Pause / No-Face Banner */}
                {cameraState === 'ready' && !faceDetected && !savedScan && (
                  <div
                    role="status"
                    className="absolute bottom-3 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 px-4 py-2 rounded-full bg-[#C9382E]/95 text-white text-xs font-medium text-center shadow-sm"
                  >
                    {scanning
                      ? 'Pemindaian terjeda otomatis. Hadapkan wajah ke kamera untuk melanjutkan.'
                      : 'Wajah belum terdeteksi. Posisikan wajah di depan kamera dengan cahaya cukup.'}
                  </div>
                )}
              </div>
            )}

            {/* Chart.js Live BVP Monitor + Mode Proyektor */}
            <LivePulseChart
              ref={chartRef}
              projectorMode={projectorMode}
              onToggleProjector={() => setProjectorMode((p) => !p)}
              scanning={scanning && faceDetected}
              bpm={liveBpm}
            />

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-[#DDEEEC]/75">
                <span>
                  {isAutoPaused
                    ? 'TERJEDA (MENUNGGU WAJAH)'
                    : savedScan && !scanning
                    ? 'PEMINDAIAN SELESAI'
                    : 'PROGRES PEMINDAIAN'}
                </span>
                <span className="tabular-nums">{progressPct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isAutoPaused ? 'bg-[#FF5A52]' : 'bg-[#0FA8A3]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Scan Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={scanning || analyzing || cameraState === 'denied'}
                onClick={() => void handleStartScan()}
                className="h-11 px-6 rounded-full bg-[#C9382E] text-white text-sm font-semibold inline-flex items-center gap-2 hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isAutoPaused
                    ? 'Terjeda (Menunggu Wajah)...'
                    : scanning
                    ? 'Sedang Memindai...'
                    : savedScan
                    ? 'Scan Ulang 20 Detik'
                    : 'Mulai Scan 20 Detik'}
                </span>
              </button>

              {(scanning || savedScan) && (
                <button
                  type="button"
                  onClick={() => {
                    setScanning(false);
                    setElapsedSec(0);
                    setSavedScan(null);
                    rgbSamplesRef.current = [];
                    chartRef.current?.reset();
                    if (cameraState !== 'ready' || !streamRef.current) {
                      void startCamera();
                    }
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

        {/* Right: Open-Canvas Context Form & ROI Guide */}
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
                <div className="p-3.5 rounded-2xl border border-[#004B47]/12 text-xs text-[#0A3D3A] space-y-1">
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

            {/* Panduan Area Masking ROI */}
            <div className="pt-6 border-t border-[#004B47]/12 space-y-4">
              <div className="flex items-center gap-3.5">
                <NumberBadge value="02" />
                <div>
                  <h2 className="font-editorial font-normal text-2xl text-[#0A3D3A]">
                    Area yang Diukur (Masking)
                  </h2>
                  <p className="text-xs text-[#0A3D3A]/70">
                    3 zona kapiler kulit wajah dilacak otomatis oleh MediaPipe FaceMesh.
                  </p>
                </div>
              </div>

              <ul className="divide-y divide-[#004B47]/10 border-y border-[#004B47]/10 text-xs text-[#0A3D3A]/80">
                <li className="py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#0A3D3A]">Zona Dahi</span>
                  <span>Stabil dari kedipan mata &amp; ekspresi mulut</span>
                </li>
                <li className="py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#0A3D3A]">Pipi Kiri &amp; Kanan</span>
                  <span>Kepadatan pembuluh darah kapiler tinggi</span>
                </li>
                <li className="py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#0A3D3A]">Auto-Pause Pintar</span>
                  <span>Otomatis jeda bila wajah keluar bingkai</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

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
                <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                  {savedScan.result.profile_name}
                </h2>
              </div>
            </div>
            <span
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold ${
                RISK_PILL[savedScan.result.risk_level]?.cls || RISK_PILL.Moderate.cls
              }`}
            >
              {RISK_PILL[savedScan.result.risk_level]?.label || savedScan.result.risk_level}
            </span>
          </div>

          <p className="text-sm text-[#0A3D3A]/85 leading-relaxed max-w-3xl">
            {savedScan.result.profile_summary}
          </p>

          <div className="border-y border-[#004B47]/12 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#004B47]/10">
            <div className="py-4 px-4">
              <div className="text-xs text-[#0A3D3A]/65">Skor Stres Otonom</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.result.stress_score}
                <span className="text-xs font-normal text-[#0A3D3A]/60">/100</span>
              </div>
            </div>
            <div className="py-4 px-4">
              <div className="text-xs text-[#0A3D3A]/65">Denyut Jantung</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.input.heart_rate_bpm}
                <span className="text-xs font-normal text-[#0A3D3A]/60"> BPM</span>
              </div>
            </div>
            <div className="py-4 px-4">
              <div className="text-xs text-[#0A3D3A]/65">HRV (RMSSD)</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.input.rmssd_ms}
                <span className="text-xs font-normal text-[#0A3D3A]/60"> ms</span>
              </div>
            </div>
            <div className="py-4 px-4">
              <div className="text-xs text-[#0A3D3A]/65">Kualitas Sinyal</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#004B47]">
                {savedScan.input.signal_quality}%
              </div>
            </div>
          </div>

          {previousScan && previousScan.id !== savedScan.id && (
            <div className="py-4 border-b border-[#004B47]/12 space-y-2">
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
            <div className="pl-4 py-1 border-l-2 border-[#FF5A52] flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FF5A52] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-[#0A3D3A] leading-relaxed">
                <strong>Pola ritme &amp; stres perlu perhatian:</strong> hasil menunjukkan beban otonom
                yang tinggi. Pertimbangkan istirahat cukup dan konsultasi ke tenaga medis bila keluhan
                berlanjut.
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="h-11 px-6 rounded-full bg-[#004B47] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#063936] transition-colors"
            >
              <span>Buka Dashboard &amp; Simulator</span>
            </Link>
            <Link
              href="/recovery"
              className="h-11 px-6 rounded-full bg-[#C9382E] text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-105 transition-all"
            >
              <span>Buat Protokol Pemulihan</span>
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
