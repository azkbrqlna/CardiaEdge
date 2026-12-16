'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  Camera,
  ChevronLeft,
  ChevronRight,
  Printer,
  RotateCcw,
  Sliders,
  TrendingDown,
  TrendingUp,
  Wind,
} from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { PrintSummarySheet } from '@/components/export/ExportCard';
import { AppWorkspaceShell } from '@/components/layout/AppWorkspaceShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { ThemedSelect } from '@/components/ui/ThemedSelect';
import { apiClient } from '@/lib/api';
import {
  clampNumber,
  INPUT_RANGES,
  RISK_LEVEL_META,
} from '@/lib/constants';
import { mockSimulate } from '@/lib/mockApi';
import { remoteStorage } from '@/lib/storage';
import { useSession } from '@/lib/useSession';
import type {
  AutonomicRadar,
  ScanMetricsInput,
  SimulateResponse,
  StoredScan,
} from '@/lib/types';

function formatDecimal(val: number, maxDecimals = 1): string {
  if (!Number.isFinite(val)) return '0';
  return Number(val.toFixed(maxDecimals)).toString();
}

function recommendBreatheProtocol(scan: StoredScan): string {
  const name = scan.result.profile_name.toLowerCase();
  if (name.includes('fight') || scan.result.risk_level === 'Severe' || scan.result.risk_level === 'High') {
    return 'cyclic-sighing';
  }
  if (name.includes('stimulated') || name.includes('tense')) {
    return 'box-4444';
  }
  if (name.includes('exhausted') || name.includes('depleted')) {
    return '4-7-8';
  }
  return 'coherent-55';
}

/** 4-Axis SVG Autonomic Radar Visualizer (live morphing with What-If Simulator) */
function AutonomicRadarSvg({
  baseline,
  projected,
}: {
  baseline: AutonomicRadar;
  projected?: AutonomicRadar | null;
}) {
  const cx = 136;
  const cy = 114;
  const maxR = 68;

  const toPoints = (r: AutonomicRadar) => {
    const top = `${cx},${cy - (clampNumber(r.vagal_tone, 5, 100) / 100) * maxR}`;
    const right = `${cx + (clampNumber(r.autonomic_balance, 5, 100) / 100) * maxR},${cy}`;
    const bottom = `${cx},${cy + (clampNumber(r.cardiac_calm, 5, 100) / 100) * maxR}`;
    const left = `${cx - (clampNumber(r.recovery_readiness, 5, 100) / 100) * maxR},${cy}`;
    return `${top} ${right} ${bottom} ${left}`;
  };

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 272 228" className="w-full max-w-[276px] h-auto" role="img" aria-label="Radar Kesiapan Otonom 4 Sumbu">
        {/* Concentric diamond grid rings */}
        {[0.33, 0.66, 1].map((scale) => {
          const d = maxR * scale;
          return (
            <polygon
              key={scale}
              points={`${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}`}
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
          );
        })}
        {/* Axis lines */}
        <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="rgba(255,255,255,0.14)" strokeWidth="1" />

        {/* Baseline Polygon */}
        <polygon
          points={toPoints(baseline)}
          fill="rgba(15, 168, 163, 0.28)"
          stroke="#5EEAD4"
          strokeWidth="2"
          className="transition-all duration-500 ease-out"
        />

        {/* Projected What-If Polygon (dashed coral overlay when simulated) */}
        {projected && (
          <polygon
            points={toPoints(projected)}
            fill="rgba(255, 90, 82, 0.16)"
            stroke="#FF5A52"
            strokeWidth="2"
            strokeDasharray="4 3"
            className="transition-all duration-500 ease-out"
          />
        )}

        {/* Axis labels (Bahasa Indonesia) */}
        <text x={cx} y={24} textAnchor="middle" fill="#DDEEEC" fontSize="9.5" fontFamily="monospace">
          TONUS VAGAL {Math.round(baseline.vagal_tone)}%
        </text>
        <text x={268} y={cy + 3} textAnchor="end" fill="#DDEEEC" fontSize="9" fontFamily="monospace">
          SEIMBANG {Math.round(baseline.autonomic_balance)}%
        </text>
        <text x={cx} y={210} textAnchor="middle" fill="#DDEEEC" fontSize="9.5" fontFamily="monospace">
          TENANG {Math.round(baseline.cardiac_calm)}%
        </text>
        <text x={4} y={cy + 3} textAnchor="start" fill="#DDEEEC" fontSize="9" fontFamily="monospace">
          PULIH {Math.round(baseline.recovery_readiness)}%
        </text>
      </svg>
      <p className="sr-only">
        Tonus Vagal {Math.round(baseline.vagal_tone)}%, Keseimbangan {Math.round(baseline.autonomic_balance)}%,
        Ketenangan Jantung {Math.round(baseline.cardiac_calm)}%, Kesiapan Pulih {Math.round(baseline.recovery_readiness)}%.
      </p>
    </div>
  );
}

/** 14-Scan Trend Chart (Smooth SVG Area & Interactive Points, Light + Dark Mode) */
function TrendAreaChart({
  scans,
  selectedIndex,
  onSelectScan,
}: {
  scans: StoredScan[];
  selectedIndex: number;
  onSelectScan: (idx: number) => void;
}) {
  const ordered = scans
    .map((scan, originalIndex) => ({ scan, originalIndex }))
    .reverse();
  if (ordered.length === 0) return null;

  const w = 520;
  const h = 156;
  const padX = 28;
  const padY = 22;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const coords = ordered.map((item, idx) => {
    const x =
      ordered.length === 1 ? w / 2 : padX + (idx / (ordered.length - 1)) * innerW;
    const y = padY + innerH - (clampNumber(item.scan.result.stress_score, 0, 100) / 100) * innerH;
    return { x, y, scan: item.scan, originalIndex: item.originalIndex };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(h - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(h - padY).toFixed(1)} Z`
      : '';

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40 overflow-visible" role="img" aria-label="Tren Skor Stres Otonom">
        <defs>
          <linearGradient id="stressAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0FA8A3" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0FA8A3" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[0, 50, 100].map((v) => {
          const y = padY + innerH - (v / 100) * innerH;
          return (
            <g key={v}>
              <line
                x1={padX}
                y1={y}
                x2={w - padX}
                y2={y}
                className="stroke-[#004B47]/15 dark:stroke-white/12"
                strokeDasharray="3 4"
              />
              <text
                x={0}
                y={y + 3}
                className="fill-[#0A3D3A]/60 dark:fill-[#A1A1AA]"
                fontSize="9"
                fontFamily="monospace"
              >
                {v}
              </text>
            </g>
          );
        })}
        {areaPath && <path d={areaPath} fill="url(#stressAreaGrad)" />}
        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            className="stroke-[#004B47] dark:stroke-[#5EEAD4]"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {coords.map((c) => {
          const isSelected = c.originalIndex === selectedIndex;
          const dateLabel = new Date(c.scan.created_at).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          });
          return (
            <g
              key={c.scan.id}
              onClick={() => onSelectScan(c.originalIndex)}
              className="cursor-pointer"
            >
              <title>
                {`${dateLabel} · Skor ${formatDecimal(c.scan.result.stress_score)}/100 (${c.scan.result.profile_name})`}
              </title>
              <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
              {isSelected && (
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="9.5"
                  className="fill-[#0FA8A3]/20 dark:fill-[#5EEAD4]/20"
                />
              )}
              <circle
                cx={c.x}
                cy={c.y}
                r={isSelected ? '5.5' : '4.5'}
                className={
                  isSelected
                    ? 'fill-[#C9382E] stroke-white dark:fill-[#5EEAD4] dark:stroke-[#0E1013]'
                    : 'fill-white stroke-[#0FA8A3] dark:fill-[#161920] dark:stroke-[#2DD4BF]'
                }
                strokeWidth="2.5"
              />
              <text
                x={c.x}
                y={c.y - 11}
                textAnchor="middle"
                className={
                  isSelected
                    ? 'fill-[#C9382E] dark:fill-[#5EEAD4]'
                    : 'fill-[#004B47] dark:fill-[#E4E4E7]'
                }
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {formatDecimal(c.scan.result.stress_score)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-[#0A3D3A]/60">
        <span className="shrink-0">Scan Terawal</span>
        <span className="truncate text-center">
          <span className="hidden sm:inline">{ordered.length} rekaman terakhir · klik titik untuk melihat detail</span>
          <span className="sm:hidden">{ordered.length} rekaman · ketuk titik</span>
        </span>
        <span className="shrink-0">Terbaru</span>
      </div>
    </div>
  );
}

function DashboardContent() {
  const { user } = useSession();
  const [scans, setScans] = useState<StoredScan[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [simInput, setSimInput] = useState<ScanMetricsInput | null>(null);
  const [simResult, setSimResult] = useState<SimulateResponse | null>(null);

  const refreshScans = useCallback(async () => {
    setErrorMsg(null);
    const list = await remoteStorage.listScans(14);
    setScans(list);
    setSelectedIndex(0);
    if (list[0]) {
      setSimInput({ ...list[0].input });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    remoteStorage
      .listScans(14)
      .then((list) => {
        if (!active) return;
        setScans(list);
        setSelectedIndex(0);
        if (list[0]) {
          setSimInput({ ...list[0].input });
        }
      })
      .catch(() => {
        if (active) setErrorMsg('Gagal memuat riwayat pemindaian. Silakan coba lagi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeScan = scans[selectedIndex] ?? scans[0] ?? null;

  const isSimModified = Boolean(
    activeScan &&
    simInput &&
    (simInput.sleep_hours !== activeScan.input.sleep_hours ||
      simInput.caffeine_cups !== activeScan.input.caffeine_cups ||
      simInput.rmssd_ms !== activeScan.input.rmssd_ms ||
      simInput.heart_rate_bpm !== activeScan.input.heart_rate_bpm),
  );

  // Debounced What-If Simulator (250ms + AbortController, hanya jalan saat slider/skenario diubah)
  useEffect(() => {
    if (!activeScan || !simInput || !isSimModified) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiClient.simulate(
          { baseline: activeScan.input, modified: simInput },
          controller.signal,
        );
        setSimResult(res);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const fallback = mockSimulate({ baseline: activeScan.input, modified: simInput });
        const anchoredScore = Number(
          clampNumber(activeScan.result.stress_score + fallback.delta_score, 0, 100).toFixed(1),
        );
        const anchoredDelta = Number(
          (anchoredScore - activeScan.result.stress_score).toFixed(1),
        );
        setSimResult({
          ...fallback,
          baseline: {
            ...fallback.baseline,
            stress_score: activeScan.result.stress_score,
            risk_level: activeScan.result.risk_level,
            profile_name: activeScan.result.profile_name,
            sympathetic_pct: activeScan.result.sympathetic_pct,
          },
          modified: {
            ...fallback.modified,
            stress_score: anchoredScore,
          },
          delta_score: anchoredDelta,
        });
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [activeScan, simInput, isSimModified]);

  const activeSimResult = isSimModified ? simResult : null;

  const handleSelectScan = (idx: number) => {
    setSelectedIndex(idx);
    const chosen = scans[idx];
    if (chosen) {
      setSimInput({ ...chosen.input });
      setSimResult(null);
    }
  };

  const applyQuickScenario = (type: 'sleep' | 'breathe' | 'reset') => {
    if (!activeScan) return;
    if (type === 'reset') {
      setSimInput({ ...activeScan.input });
      return;
    }
    if (type === 'sleep') {
      setSimInput({
        ...activeScan.input,
        sleep_hours: clampNumber(activeScan.input.sleep_hours + 2, INPUT_RANGES.sleep_hours.min, INPUT_RANGES.sleep_hours.max),
        caffeine_cups: 0,
        rmssd_ms: clampNumber(activeScan.input.rmssd_ms + 14, INPUT_RANGES.rmssd_ms.min, INPUT_RANGES.rmssd_ms.max),
      });
      return;
    }
    setSimInput({
      ...activeScan.input,
      rmssd_ms: clampNumber(activeScan.input.rmssd_ms + 18, INPUT_RANGES.rmssd_ms.min, INPUT_RANGES.rmssd_ms.max),
      heart_rate_bpm: clampNumber(activeScan.input.heart_rate_bpm - 10, INPUT_RANGES.heart_rate_bpm.min, INPUT_RANGES.heart_rate_bpm.max),
    });
  };

  const riskMeta = activeScan
    ? RISK_LEVEL_META[activeScan.result.risk_level] || RISK_LEVEL_META.Moderate
    : RISK_LEVEL_META.Low;

  const gaugeRadius = 52;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;

  return (
    <AppWorkspaceShell
      eyebrow="Analitik Biometrik · HRV & What-If Simulator"
      title={
        <>
          Dashboard{' '}
          <span className="font-editorial italic font-normal text-[#004B47]">
            keseimbangan otonom
          </span>{' '}
          dan simulasi pemulihan.
        </>
      }
      subtitle="Pantau skor stres otonom, keseimbangan saraf simpatetik vs parasimpatetik, metrik HRV, dan uji skenario perbaikan gaya hidup secara real-time."
      headerRight={
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {activeScan && (
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-full bg-white border border-[#004B47]/15 text-[#0A3D3A] text-xs font-medium inline-flex items-center justify-center gap-2 hover:bg-[#E8F3F1] cursor-pointer print:hidden"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cetak Ringkasan</span>
            </button>
          )}
          <Link
            href="/scan"
            className="flex-1 sm:flex-none min-h-[44px] px-5 rounded-full bg-[#C9382E] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all print:hidden"
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Scan Baru</span>
          </Link>
        </div>
      }
    >
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[#FF5A52]/10 border border-[#FF5A52]/30 flex items-center justify-between gap-3 text-xs text-[#991B1B]"
        >
          <span className="font-medium">{errorMsg}</span>
          <button
            type="button"
            onClick={() => void refreshScans()}
            className="text-xs font-semibold underline shrink-0 cursor-pointer"
          >
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="h-72 rounded-3xl bg-[#004B47]/10 animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map((k) => (
              <div key={k} className="h-24 rounded-2xl bg-white border border-[#004B47]/10 animate-pulse" />
            ))}
          </div>
        </div>
      ) : !activeScan ? (
        <div className="py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center animate-[editorialReveal_550ms_cubic-bezier(0.22,1,0.36,1)_both]">
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-[#0FA8A3]/35" />
              <div className="absolute inset-6 rounded-full border border-[#004B47]/15" />
              <Activity className="w-11 h-11 text-[#004B47]" aria-hidden="true" />
            </div>
          </div>
          <div className="lg:col-span-8 space-y-4">
            <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#004B47]/70">
              Siap Memulai Pemantauan
            </span>
            <h2 className="font-editorial font-normal text-3xl sm:text-4xl text-[#0A3D3A]">
              Belum ada rekaman biometrik di akunmu.
            </h2>
            <p className="text-sm text-[#0A3D3A]/75 leading-relaxed max-w-xl">
              Profil kalibrasi awalmu sudah aktif. Lakukan pemindaian PulseCam 20 detik untuk melihat
              radar otonom, tren stres, dan What-If Recovery Simulator.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/scan"
                className="h-11 px-6 rounded-full bg-[#C9382E] text-white text-sm font-semibold inline-flex items-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Mulai Scan 20 Detik</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          <PrintSummarySheet
            scan={activeScan}
            userName={user?.full_name}
            userEmail={user?.email}
          />
          <div className="space-y-12 animate-[editorialReveal_550ms_cubic-bezier(0.22,1,0.36,1)_both] print:hidden">
            {/* Supportive Professional Help Banner (borderless left-accent callout) */}
            {(activeScan.result.show_professional_help || activeScan.result.risk_level === 'Severe') && (
              <div className="pl-5 py-1 border-l-2 border-[#FF5A52] flex items-start gap-3.5">
                <AlertCircle className="w-5 h-5 text-[#FF5A52] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="font-semibold text-sm text-[#0A3D3A]">
                    Pola Ritme &amp; Stres Perlu Perhatian
                  </h2>
                  <p className="text-xs text-[#0A3D3A]/80 leading-relaxed max-w-3xl">
                    Skor pemulihanmu saat ini menunjukkan beban otonom yang cukup tinggi. Luangkan
                    waktu untuk istirahat, praktikkan pernapasan lambat di Studio Napas, dan
                    pertimbangkan berkonsultasi dengan tenaga kesehatan bila kondisi ini menetap.
                  </p>
                </div>
              </div>
            )}

            {/* 1. HERO TELEMETRY CENTERPIECE (Deep Teal, Animated Dual Gauge + 4-Axis Radar) */}
            <section className="relative rounded-3xl bg-[#004B47] text-white p-5 sm:p-8 lg:p-10 overflow-hidden print:[print-color-adjust:exact]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 -right-24 w-80 h-80 rounded-full border border-white/10 bg-[#0FA8A3]/10"
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-center">
                {/* Left: Stress Dial + Profile */}
                <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                    <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-[#DDEEEC]/70">
                      Autonomic Stress Score
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${riskMeta.darkHeroBadge}`}
                    >
                      {riskMeta.label}
                    </span>
                    {selectedIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSelectScan(0)}
                        className="min-h-[32px] px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-mono text-[#5EEAD4] hover:bg-white/15 cursor-pointer print:hidden"
                      >
                        Riwayat · Kembali ke terbaru
                      </button>
                    )}
                    <span className="text-[11px] font-mono text-[#DDEEEC]/65 sm:ml-auto">
                      {new Date(activeScan.created_at).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-5 sm:gap-6">
                    {/* Radial Score Dial */}
                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border border-white/10" />
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                        <circle
                          cx="64"
                          cy="64"
                          r={gaugeRadius}
                          fill="none"
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="9"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r={gaugeRadius}
                          fill="none"
                          stroke={riskMeta.stroke}
                          strokeWidth="9"
                          strokeLinecap="round"
                          strokeDasharray={gaugeCirc}
                          strokeDashoffset={
                            gaugeCirc *
                            (1 - clampNumber(activeScan.result.stress_score, 0, 100) / 100)
                          }
                          className="transition-all duration-700 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                          {formatDecimal(activeScan.result.stress_score)}
                        </span>
                        <span className="font-mono text-[10px] text-[#DDEEEC]/65">/100</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h2 className="font-editorial font-normal text-2xl sm:text-4xl leading-[1.08] text-white">
                        {activeScan.result.profile_name}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#DDEEEC]/80 leading-relaxed max-w-lg">
                        {activeScan.result.profile_summary}
                      </p>
                    </div>
                  </div>

                  {/* Sympathetic vs Parasympathetic Bar */}
                  <div className="space-y-2 pt-2">
                    <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[11px] sm:text-xs font-medium text-[#DDEEEC]">
                      <span>Simpatetik (Gas) · {activeScan.result.sympathetic_pct}%</span>
                      <span>Parasimpatetik (Rem) · {activeScan.result.parasympathetic_pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/15 overflow-hidden flex">
                      <div
                        className="h-full bg-[#FF5A52] transition-all duration-700 ease-out"
                        style={{ width: `${activeScan.result.sympathetic_pct}%` }}
                      />
                      <div
                        className="h-full bg-[#0FA8A3] transition-all duration-700 ease-out"
                        style={{ width: `${activeScan.result.parasympathetic_pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Konteks Scan Saat Pengukuran */}
                  <div className="pt-3 border-t border-white/12 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] font-mono text-[#DDEEEC]/80">
                    <span>
                      TIDUR <strong className="text-white">{formatDecimal(activeScan.input.sleep_hours)} jam</strong>
                    </span>
                    <span>
                      KAFEIN <strong className="text-white">{activeScan.input.caffeine_cups} cangkir</strong>
                    </span>
                    <span>
                      AKTIVITAS <strong className="text-[#5EEAD4]">{activeScan.input.activity_context}</strong>
                    </span>
                  </div>
                </div>

                {/* Right: Live 4-Axis SVG Radar */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center border-t lg:border-t-0 lg:border-l border-white/12 pt-6 lg:pt-0 lg:pl-8">
                  <AutonomicRadarSvg
                    baseline={activeScan.result.radar_metrics}
                    projected={activeSimResult ? activeSimResult.modified.radar_metrics : null}
                  />
                  {activeSimResult && (
                    <span className="text-[10px] font-mono text-[#DDEEEC]/80 mt-1">
                      Garis putus-putus coral = proyeksi What-If Simulator
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* 2. OPEN-CANVAS 6-METRIC HAIRLINE TELEMETRY STRIP (card rapi di mobile/tablet, hairline strip di desktop) */}
            <section
              aria-label="Metrik HRV dan Sinyal rPPG"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-0 lg:border-y lg:border-[#004B47]/12 lg:divide-x lg:divide-[#004B47]/10"
            >
              {[
                { label: 'Heart Rate', val: `${Math.round(activeScan.input.heart_rate_bpm)}`, unit: 'BPM', note: 'Detak per menit' },
                { label: 'RMSSD', val: formatDecimal(activeScan.input.rmssd_ms), unit: 'ms', note: 'Kecepatan tubuh rileks' },
                { label: 'SDNN', val: formatDecimal(activeScan.input.sdnn_ms), unit: 'ms', note: 'Daya tahan stres' },
                { label: 'pNN50', val: formatDecimal(activeScan.input.pnn50_pct), unit: '%', note: 'Kelenturan ritme jantung' },
                { label: 'LF / HF', val: activeScan.input.lf_hf_ratio.toFixed(2), unit: 'rasio', note: 'Rasio tegang vs tenang' },
                { label: 'Sinyal SQI', val: `${Math.round(activeScan.input.signal_quality)}`, unit: '%', note: 'Kejernihan kamera' },
              ].map((m) => (
                <div
                  key={m.label}
                  className="p-4 lg:py-6 lg:px-5 rounded-2xl lg:rounded-none border lg:border-0 border-[#004B47]/12 bg-white/70 lg:bg-transparent space-y-1"
                >
                  <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#0A3D3A]/60">
                    {m.label}
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#004B47]">
                    {m.val}
                    <span className="text-xs font-normal text-[#0A3D3A]/55 ml-1">{m.unit}</span>
                  </div>
                  <div className="text-[11px] text-[#0A3D3A]/55">{m.note}</div>
                </div>
              ))}
            </section>

            {/* 3. OPEN-CANVAS ASYMMETRIC ANALYTICS (7-Col Trend + 5-Col Triggers) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              {/* Trend Chart + Scan Switcher */}
              <section className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3">
                  <NumberBadge value="01" />
                  <div>
                    <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                      Tren Skor Stres Otonom
                    </h2>
                    <p className="text-xs text-[#0A3D3A]/65">
                      Riwayat hingga 14 pemindaian terakhir yang tersimpan di akunmu.
                    </p>
                  </div>
                </div>

                <TrendAreaChart
                  scans={scans}
                  selectedIndex={selectedIndex}
                  onSelectScan={handleSelectScan}
                />

                {scans.length > 1 && (
                  <div className="pt-2 flex items-center gap-2 print:hidden">
                    <button
                      type="button"
                      aria-label="Scan lebih lama"
                      title="Scan lebih lama"
                      disabled={selectedIndex >= scans.length - 1}
                      onClick={() => handleSelectScan(Math.min(scans.length - 1, selectedIndex + 1))}
                      className="h-11 w-11 shrink-0 rounded-xl border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed bg-[#FFFFFF] border-[#004B47]/22 text-[#083532] hover:border-[#0FA8A3]/70 hover:bg-[#F5FAF9] dark:bg-[#1A1F28] dark:border-white/14 dark:text-[#F4F4F5] dark:hover:border-[#5EEAD4]/45 dark:hover:bg-[#202632]"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <div className="flex-1 min-w-0">
                      <label id="dashboard-scan-select-label" htmlFor="dashboard-scan-select" className="sr-only">
                        Pilih rekaman scan
                      </label>
                      <ThemedSelect
                        id="dashboard-scan-select"
                        labelId="dashboard-scan-select-label"
                        size="sm"
                        value={activeScan.id}
                        onChange={(id) => {
                          const idx = scans.findIndex((s) => s.id === id);
                          if (idx >= 0) handleSelectScan(idx);
                        }}
                        options={scans.map((s, idx) => {
                          const dt = new Date(s.created_at).toLocaleString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          });
                          const tag = idx === 0 ? ' · Terbaru' : '';
                          return {
                            value: s.id,
                            label: `${dt} · Skor ${formatDecimal(s.result.stress_score)}/100${tag}`,
                          };
                        })}
                      />
                    </div>

                    <button
                      type="button"
                      aria-label="Scan lebih baru"
                      title="Scan lebih baru"
                      disabled={selectedIndex <= 0}
                      onClick={() => handleSelectScan(Math.max(0, selectedIndex - 1))}
                      className="h-11 w-11 shrink-0 rounded-xl border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed bg-[#FFFFFF] border-[#004B47]/22 text-[#083532] hover:border-[#0FA8A3]/70 hover:bg-[#F5FAF9] dark:bg-[#1A1F28] dark:border-white/14 dark:text-[#F4F4F5] dark:hover:border-[#5EEAD4]/45 dark:hover:bg-[#202632]"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </section>

              {/* Triggers & Direct Actions */}
              <section className="lg:col-span-5 lg:border-l lg:border-[#004B47]/12 lg:pl-10 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <NumberBadge value="02" />
                    <div>
                      <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                        Pemicu &amp; Tindak Lanjut
                      </h2>
                      <p className="text-xs text-[#0A3D3A]/65">
                        Faktor paling dominan dari scan yang dipilih.
                      </p>
                    </div>
                  </div>

                  <ul className="divide-y divide-[#004B47]/10 border-y border-[#004B47]/10">
                    {activeScan.result.top_triggers.map((t, i) => (
                      <li
                        key={t}
                        className="py-3.5 flex items-start gap-3.5 text-xs sm:text-sm text-[#0A3D3A]"
                      >
                        <span className="font-mono text-[11px] font-bold text-[#0FA8A3] mt-0.5">
                          0{i + 1}
                        </span>
                        <span className="leading-relaxed">{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                  <Link
                    href="/recovery"
                    className="w-full sm:flex-1 min-h-[44px] px-5 rounded-full bg-[#004B47] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#063936] dark:bg-[#0D3B38] dark:text-[#5EEAD4] dark:border dark:border-[#5EEAD4]/35 dark:hover:bg-[#134E4A] active:scale-[0.98] transition-all"
                  >
                    <span>Protokol 7 Hari</span>
                  </Link>
                  <Link
                    href={`/breathe?protocol=${recommendBreatheProtocol(activeScan)}`}
                    className="w-full sm:w-auto min-h-[44px] px-5 rounded-full bg-[#004B47]/[0.08] text-[#004B47] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#004B47]/15 active:scale-[0.98] transition-all"
                  >
                    <Wind className="w-3.5 h-3.5 text-[#0FA8A3]" aria-hidden="true" />
                    <span>Studio Napas</span>
                  </Link>
                </div>
              </section>
            </div>

            {/* 4. OPEN-CANVAS WHAT-IF RECOVERY SIMULATOR */}
            {simInput && (
              <section className="pt-10 border-t border-[#004B47]/12 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-center gap-3.5">
                    <NumberBadge value="03" />
                    <div>
                      <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A] flex items-center gap-2.5">
                        <Sliders className="w-5 h-5 text-[#0FA8A3]" aria-hidden="true" />
                        <span>What-If Recovery Simulator</span>
                      </h2>
                      <p className="text-xs text-[#0A3D3A]/70">
                        Geser parameter atau pilih skenario cepat untuk melihat proyeksi skor stres,
                        profil otonom, dan 4 sumbu radar secara langsung.
                      </p>
                    </div>
                  </div>

                  {/* Live Delta Readout (muncul hanya saat user mengubah parameter) */}
                  {activeSimResult ? (
                    <div
                      aria-live="polite"
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border ${activeSimResult.delta_score <= 0
                        ? 'bg-[#0FA8A3]/15 text-[#004B47] border-[#0FA8A3]/30 dark:bg-[#0D3B38] dark:text-[#5EEAD4] dark:border-[#5EEAD4]/30'
                        : 'bg-[#FF5A52]/15 text-[#991B1B] border-[#FF5A52]/30 dark:text-[#FCA5A5]'
                        }`}
                    >
                      {activeSimResult.delta_score <= 0 ? (
                        <TrendingDown className="w-4 h-4 text-[#0FA8A3] dark:text-[#5EEAD4] shrink-0" aria-hidden="true" />
                      ) : (
                        <TrendingUp className="w-4 h-4 text-[#FF5A52] shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-mono font-bold text-xs sm:text-sm tabular-nums">
                        Proyeksi: {formatDecimal(activeSimResult.modified.stress_score)}/100 (
                        {activeSimResult.delta_score > 0
                          ? `+${formatDecimal(activeSimResult.delta_score)}`
                          : formatDecimal(activeSimResult.delta_score)}
                        )
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-mono text-[#0A3D3A]/60">
                      Geser slider atau pilih skenario untuk simulasi
                    </span>
                  )}
                </div>

                {/* Ringkasan Proyeksi Lengkap (tampil langsung di samping simulator saat aktif) */}
                {activeSimResult && (
                  <div
                    aria-live="polite"
                    className="p-5 rounded-2xl border border-[#004B47]/15 bg-[#DDEEEC]/45 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#004B47]">
                          Proyeksi Profil &amp; Risiko
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-[#0A3D3A]">
                            {activeSimResult.modified.profile_name}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${(RISK_LEVEL_META[activeSimResult.modified.risk_level] || RISK_LEVEL_META.Moderate).pillClass
                              }`}
                          >
                            {(RISK_LEVEL_META[activeSimResult.modified.risk_level] || RISK_LEVEL_META.Moderate).label}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs font-mono text-[#0A3D3A]/80 tabular-nums">
                        Simpatetik: {activeScan.result.sympathetic_pct}% →{' '}
                        <strong className="text-[#004B47]">
                          {activeSimResult.modified.sympathetic_pct}%
                        </strong>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#004B47]/10">
                      {(
                        [
                          {
                            label: 'Tonus Vagal',
                            base: activeScan.result.radar_metrics.vagal_tone,
                            next: activeSimResult.modified.radar_metrics.vagal_tone,
                          },
                          {
                            label: 'Keseimbangan',
                            base: activeScan.result.radar_metrics.autonomic_balance,
                            next: activeSimResult.modified.radar_metrics.autonomic_balance,
                          },
                          {
                            label: 'Ketenangan',
                            base: activeScan.result.radar_metrics.cardiac_calm,
                            next: activeSimResult.modified.radar_metrics.cardiac_calm,
                          },
                          {
                            label: 'Kesiapan Pulih',
                            base: activeScan.result.radar_metrics.recovery_readiness,
                            next: activeSimResult.modified.radar_metrics.recovery_readiness,
                          },
                        ] as const
                      ).map((axis) => {
                        const diff = Math.round(axis.next) - Math.round(axis.base);
                        return (
                          <div key={axis.label} className="space-y-0.5">
                            <div className="text-[10px] font-mono uppercase text-[#0A3D3A]/65">
                              {axis.label}
                            </div>
                            <div className="font-mono text-xs tabular-nums text-[#0A3D3A] flex items-center gap-1.5">
                              <span className="text-[#0A3D3A]/60">{Math.round(axis.base)}%</span>
                              <span aria-hidden="true">→</span>
                              <strong className="text-[#004B47]">{Math.round(axis.next)}%</strong>
                              {diff !== 0 && (
                                <span
                                  className={
                                    diff > 0
                                      ? 'text-[10px] font-semibold text-[#0FA8A3]'
                                      : 'text-[10px] font-semibold text-[#FF5A52]'
                                  }
                                >
                                  ({diff > 0 ? `+${diff}` : diff})
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 1-Click Scenario Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#0A3D3A]/60 mr-1">
                    Skenario Cepat:
                  </span>
                  <button
                    type="button"
                    onClick={() => applyQuickScenario('sleep')}
                    className="min-h-[44px] px-4 rounded-full bg-[#004B47]/[0.07] text-xs font-medium text-[#0A3D3A] hover:bg-[#004B47]/15 cursor-pointer transition-colors"
                  >
                    Tidur +2 jam &amp; 0 Kafein
                  </button>
                  <button
                    type="button"
                    onClick={() => applyQuickScenario('breathe')}
                    className="min-h-[44px] px-4 rounded-full bg-[#004B47]/[0.07] text-xs font-medium text-[#0A3D3A] hover:bg-[#004B47]/15 cursor-pointer transition-colors"
                  >
                    Setelah Cyclic Sighing 5 mnt
                  </button>
                  <button
                    type="button"
                    disabled={!isSimModified}
                    onClick={() => applyQuickScenario('reset')}
                    className="min-h-[44px] px-4 rounded-full text-xs font-medium text-[#0A3D3A]/70 hover:text-[#0A3D3A] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* 4 Open Precision Sliders (tanpa kotak card) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 pt-2">
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label htmlFor="sim-sleep">Durasi Tidur</label>
                      <span className="font-mono tabular-nums text-[#004B47] font-bold">
                        {formatDecimal(simInput.sleep_hours)} jam
                      </span>
                    </div>
                    <input
                      id="sim-sleep"
                      type="range"
                      min={INPUT_RANGES.sleep_hours.min}
                      max={INPUT_RANGES.sleep_hours.max}
                      step={INPUT_RANGES.sleep_hours.step}
                      value={simInput.sleep_hours}
                      onChange={(e) =>
                        setSimInput((p) =>
                          p
                            ? {
                              ...p,
                              sleep_hours: clampNumber(
                                Number(e.target.value),
                                INPUT_RANGES.sleep_hours.min,
                                INPUT_RANGES.sleep_hours.max,
                              ),
                            }
                            : p,
                        )
                      }
                      className="w-full accent-[#0FA8A3]"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label htmlFor="sim-caffeine">Kafein</label>
                      <span className="font-mono tabular-nums text-[#004B47] font-bold">
                        {simInput.caffeine_cups} cangkir
                      </span>
                    </div>
                    <input
                      id="sim-caffeine"
                      type="range"
                      min={INPUT_RANGES.caffeine_cups.min}
                      max={INPUT_RANGES.caffeine_cups.max}
                      step={INPUT_RANGES.caffeine_cups.step}
                      value={simInput.caffeine_cups}
                      onChange={(e) =>
                        setSimInput((p) =>
                          p
                            ? {
                              ...p,
                              caffeine_cups: clampNumber(
                                Number(e.target.value),
                                INPUT_RANGES.caffeine_cups.min,
                                INPUT_RANGES.caffeine_cups.max,
                              ),
                            }
                            : p,
                        )
                      }
                      className="w-full accent-[#0FA8A3]"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label htmlFor="sim-rmssd">Target RMSSD</label>
                      <span className="font-mono tabular-nums text-[#004B47] font-bold">
                        {formatDecimal(simInput.rmssd_ms)} ms
                      </span>
                    </div>
                    <input
                      id="sim-rmssd"
                      type="range"
                      min={INPUT_RANGES.rmssd_ms.min}
                      max={INPUT_RANGES.rmssd_ms.max}
                      step={INPUT_RANGES.rmssd_ms.step}
                      value={simInput.rmssd_ms}
                      onChange={(e) =>
                        setSimInput((p) =>
                          p
                            ? {
                              ...p,
                              rmssd_ms: clampNumber(
                                Number(e.target.value),
                                INPUT_RANGES.rmssd_ms.min,
                                INPUT_RANGES.rmssd_ms.max,
                              ),
                            }
                            : p,
                        )
                      }
                      className="w-full accent-[#0FA8A3]"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label htmlFor="sim-bpm">Denyut Jantung</label>
                      <span className="font-mono tabular-nums text-[#004B47] font-bold">
                        {Math.round(simInput.heart_rate_bpm)} BPM
                      </span>
                    </div>
                    <input
                      id="sim-bpm"
                      type="range"
                      min={INPUT_RANGES.heart_rate_bpm.min}
                      max={INPUT_RANGES.heart_rate_bpm.max}
                      step={INPUT_RANGES.heart_rate_bpm.step}
                      value={simInput.heart_rate_bpm}
                      onChange={(e) =>
                        setSimInput((p) =>
                          p
                            ? {
                              ...p,
                              heart_rate_bpm: clampNumber(
                                Number(e.target.value),
                                INPUT_RANGES.heart_rate_bpm.min,
                                INPUT_RANGES.heart_rate_bpm.max,
                              ),
                            }
                            : p,
                        )
                      }
                      className="w-full accent-[#0FA8A3]"
                    />
                  </div>
                </div>
              </section>
            )}
          </div>
        </>
      )}
    </AppWorkspaceShell>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
