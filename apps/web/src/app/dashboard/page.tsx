'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Activity,
  Heart,
  AlertCircle,
  RefreshCw,
  ShieldAlert,
  Sliders,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { ExportCard } from '@/components/export/ExportCard';
import { useSession } from '@/lib/useSession';
import { getStorage } from '@/lib/storage';
import { apiClient } from '@/lib/api';
import { INPUT_RANGES, NON_DIAGNOSTIC_DISCLAIMER } from '@/lib/constants';
import type { StoredScan, SimulateResponse } from '@/lib/types';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

export default function DashboardPage() {
  const { status } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latestScan, setLatestScan] = useState<StoredScan | null>(null);
  const [history, setHistory] = useState<StoredScan[]>([]);

  // What-If Simulator State
  const [simSleep, setSimSleep] = useState<number>(7);
  const [simCaffeine, setSimCaffeine] = useState<number>(1);
  const [simRmssd, setSimRmssd] = useState<number>(40);
  const [simBpm, setSimBpm] = useState<number>(75);
  const [simResult, setSimResult] = useState<SimulateResponse | null>(null);
  const [simLoading, setSimLoading] = useState(false);
  const [ariaAnnouncement, setAriaAnnouncement] = useState('');

  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    let isActive = true;
    const isUser = status === 'authenticated';
    const storage = getStorage(isUser);

    Promise.all([storage.getLatestScan(), storage.listScans(14)])
      .then(([scan, scansList]) => {
        if (!isActive) return;
        setLatestScan(scan);
        setHistory(scansList);
        if (scan) {
          setSimSleep(scan.input.sleep_hours);
          setSimCaffeine(scan.input.caffeine_cups);
          setSimRmssd(scan.input.rmssd_ms);
          setSimBpm(scan.input.heart_rate_bpm);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isActive) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat data dashboard.');
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [status]);

  // Handle What-If Simulation trigger with debounce 250ms & AbortController
  const runSimulation = useCallback(
    (sleep: number, caffeine: number, rmssd: number, bpm: number) => {
      if (!latestScan) return;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(async () => {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        const controller = new AbortController();
        abortControllerRef.current = controller;
        setSimLoading(true);

        try {
          const modifiedInput = {
            ...latestScan.input,
            sleep_hours: sleep,
            caffeine_cups: caffeine,
            rmssd_ms: rmssd,
            heart_rate_bpm: bpm,
          };

          const res = await apiClient.simulate(
            {
              baseline: latestScan.input,
              modified: modifiedInput,
            },
            controller.signal,
          );

          setSimResult(res);
          setAriaAnnouncement(
            `Simulasi diperbarui. Skor stres baru: ${Math.round(res.modified.stress_score)}, Level Risiko: ${res.modified.risk_level}`,
          );
        } catch (err: unknown) {
          if (err instanceof Error && err.name === 'AbortError') return;
          // Pertahankan hasil valid terakhir saat error
        } finally {
          setSimLoading(false);
        }
      }, 250);
    },
    [latestScan],
  );

  useEffect(() => {
    if (!latestScan) return;
    runSimulation(simSleep, simCaffeine, simRmssd, simBpm);
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [simSleep, simCaffeine, simRmssd, simBpm, latestScan, runSimulation]);

  const handleResetSimulation = () => {
    if (!latestScan) return;
    setSimSleep(latestScan.input.sleep_hours);
    setSimCaffeine(latestScan.input.caffeine_cups);
    setSimRmssd(latestScan.input.rmssd_ms);
    setSimBpm(latestScan.input.heart_rate_bpm);
    setSimResult(null);
    setAriaAnnouncement('Simulator What-If dikembalikan ke nilai awal pemindaian.');
  };
  // Render Chart.js trend graph
  useEffect(() => {
    if (!chartRef.current || history.length === 0) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const sorted = [...history].reverse();
    const labels = sorted.map((s) => new Date(s.created_at).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' }));
    const stressScores = sorted.map((s) => s.result.stress_score);
    const heartRates = sorted.map((s) => s.input.heart_rate_bpm);

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    chartInstanceRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Stress Score (0-100)',
            data: stressScores,
            borderColor: '#B3482C',
            backgroundColor: 'rgba(179, 72, 44, 0.1)',
            fill: true,
            tension: 0.3,
            borderWidth: 2,
          },
          {
            label: 'Heart Rate (BPM)',
            data: heartRates,
            borderColor: '#184635',
            backgroundColor: 'transparent',
            borderDash: [4, 4],
            tension: 0.3,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: { boxWidth: 12, font: { family: 'inherit', size: 11 } },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 180,
            grid: { color: 'rgba(0,0,0,0.05)' },
          },
          x: {
            grid: { display: false },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [history]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 space-y-8">
        {/* Screen Reader Aria Live Announcement */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {ariaAnnouncement}
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] mb-1">
              <Activity className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>Monitoring Kebugaran &amp; Saraf Otonom</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Dashboard Biometrik</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/scan"
              className="min-h-[44px] px-5 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Scan Ulang (20 Detik)</span>
            </Link>
            <Link
              href="/recovery"
              className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-xs font-bold inline-flex items-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Protokol Pemulihan</span>
            </Link>
          </div>
        </div>

        {/* Loading / Error / Empty States */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            <div className="md:col-span-2 h-72 rounded-2xl bg-[var(--surface)] border hairline-border" />
            <div className="h-72 rounded-2xl bg-[var(--surface)] border hairline-border" />
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-[var(--accent)] bg-[var(--surface)] p-6 text-[var(--accent)] flex items-center gap-3">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-bold text-sm">Gagal memuat data</p>
              <p className="text-xs opacity-90">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && !latestScan && (
          <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-8 sm:p-12 text-center space-y-6 max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display font-bold text-xl sm:text-2xl">Belum Ada Riwayat Pemindaian</h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Gunakan kamera perangkat Anda selama 20 detik atau pilih Mode Sinyal Demo untuk langsung melihat profil otonom, tingkat stres, dan skor HRV Anda.
              </p>
            </div>
            <Link
              href="/scan"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm shadow-md hover:opacity-95"
            >
              Mulai Pemindaian Pertama Sekarang
            </Link>
          </div>
        )}

        {!loading && !error && latestScan && (
          <>
            {/* Top Grid: Profile & Stress Gauge */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Card */}
              <div className="lg:col-span-2 rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                      Profil Otonom Terdeteksi
                    </span>
                    <RiskBadge level={latestScan.result.risk_level} size="md" />
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--primary)]">
                      {latestScan.result.profile_name}
                    </h2>
                    <p className="text-sm text-[var(--ink-muted)] mt-2 leading-relaxed">
                      {latestScan.result.profile_summary}
                    </p>
                  </div>
                </div>

                {/* Sympathetic vs Parasympathetic Balance Bar */}
                <div className="space-y-2 pt-4 border-t hairline-border">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[var(--accent)] font-bold">
                      Simpatetik (Fight-or-Flight): {latestScan.result.sympathetic_pct}%
                    </span>
                    <span className="text-[var(--primary)] font-bold">
                      Parasimpatetik (Rest-and-Digest): {latestScan.result.parasympathetic_pct}%
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[var(--bg)] overflow-hidden flex">
                    <div
                      className="bg-[var(--accent)] transition-all duration-500"
                      style={{ width: `${latestScan.result.sympathetic_pct}%` }}
                    />
                    <div
                      className="bg-[var(--primary)] transition-all duration-500"
                      style={{ width: `${latestScan.result.parasympathetic_pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Stress Score Gauge Card */}
              <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                  Autonomic Stress Score
                </span>
                <div className="relative w-36 h-36 flex items-center justify-center rounded-full border-8 border-[var(--primary)]/20 bg-[var(--bg)]">
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display font-black text-4xl tabular-nums">
                      {Math.round(latestScan.result.stress_score)}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase">skala 0–100</span>
                  </div>
                </div>
                <p className="text-xs text-[var(--ink-muted)]">
                  {latestScan.result.stress_score > 60
                    ? 'Tubuh berada dalam beban otonom tinggi. Disarankan melakukan jeda pemulihan.'
                    : 'Keseimbangan otonom dalam batas stabil dan terkendali.'}
                </p>
              </div>
            </div>

            {/* Professional Help Notice / Irregular Rhythm Alert */}
            {latestScan.input.irregular_rhythm_flag && (
              <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/5 p-5 flex items-start gap-4">
                <ShieldAlert className="w-6 h-6 text-[var(--accent)] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-sm text-[var(--accent)]">Perhatian Irama Detak</p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    Terdeteksi variasi jarak detak cukup tinggi. Hal ini bisa dipicu oleh kelelahan, kafein, atau aritmia ringan. Jika keluhan berlanjut, konsultasikan dengan tenaga medis secara tenang.
                  </p>
                </div>
              </div>
            )}

            {latestScan.result.show_professional_help && (
              <div className="rounded-2xl border border-[var(--primary)]/40 bg-[var(--primary)]/5 p-5 flex items-start gap-4">
                <Heart className="w-6 h-6 text-[var(--primary)] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-sm text-[var(--primary)]">Saran Profesional Suportif</p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    Indikator tonus vagal Anda menunjukkan perlunya perhatian pemulihan mendalam. Jadwalkan waktu istirahat teratur dan pertimbangkan konsultasi kesehatan rutin.
                  </p>
                </div>
              </div>
            )}

            {/* HRV Metrics Grid */}
            <div className="space-y-4">
              <h3 className="font-display font-bold text-lg">Parameter Kardiovaskular &amp; HRV</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="rounded-xl border hairline-border bg-[var(--surface)] p-4 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">Heart Rate</span>
                  <p className="font-display font-extrabold text-2xl tabular-nums">
                    {Math.round(latestScan.input.heart_rate_bpm)}
                    <span className="text-xs font-normal text-[var(--ink-muted)] ml-1">BPM</span>
                  </p>
                </div>
                <div className="rounded-xl border hairline-border bg-[var(--surface)] p-4 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">RMSSD (Vagal)</span>
                  <p className="font-display font-extrabold text-2xl tabular-nums text-[var(--primary)]">
                    {latestScan.input.rmssd_ms.toFixed(1)}
                    <span className="text-xs font-normal text-[var(--ink-muted)] ml-1">ms</span>
                  </p>
                </div>
                <div className="rounded-xl border hairline-border bg-[var(--surface)] p-4 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">SDNN</span>
                  <p className="font-display font-extrabold text-2xl tabular-nums">
                    {latestScan.input.sdnn_ms.toFixed(1)}
                    <span className="text-xs font-normal text-[var(--ink-muted)] ml-1">ms</span>
                  </p>
                </div>
                <div className="rounded-xl border hairline-border bg-[var(--surface)] p-4 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">pNN50</span>
                  <p className="font-display font-extrabold text-2xl tabular-nums">
                    {latestScan.input.pnn50_pct.toFixed(1)}
                    <span className="text-xs font-normal text-[var(--ink-muted)] ml-1">%</span>
                  </p>
                </div>
                <div className="rounded-xl border hairline-border bg-[var(--surface)] p-4 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">LF/HF Ratio</span>
                  <p className="font-display font-extrabold text-2xl tabular-nums">
                    {latestScan.input.lf_hf_ratio.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-xl border hairline-border bg-[var(--surface)] p-4 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">Signal Quality (SQI)</span>
                  <p className="font-display font-extrabold text-2xl tabular-nums text-[var(--primary)]">
                    {Math.round(latestScan.input.signal_quality)}
                    <span className="text-xs font-normal text-[var(--ink-muted)] ml-1">%</span>
                  </p>
                </div>
              </div>
            </div>

            {/* WHAT-IF RECOVERY SIMULATOR */}
            <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[var(--primary)]" />
                  <div>
                    <h3 className="font-display font-bold text-lg">What-If Recovery Simulator</h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Simulasikan perubahan durasi tidur, kafein, dan HRV untuk melihat proyeksi penurunan tingkat stres Anda.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetSimulation}
                  className="min-h-[36px] px-3 rounded-xl border hairline-border text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[var(--bg)] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Nilai</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
                {/* Sliders */}
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <label htmlFor="sim-sleep" className="text-[var(--ink-muted)]">Durasi Tidur (Jam)</label>
                      <span className="font-bold">{simSleep} jam</span>
                    </div>
                    <input
                      id="sim-sleep"
                      type="range"
                      min={INPUT_RANGES.sleep_hours.min}
                      max={INPUT_RANGES.sleep_hours.max}
                      step={INPUT_RANGES.sleep_hours.step}
                      value={simSleep}
                      onChange={(e) => setSimSleep(Number(e.target.value))}
                      className="w-full accent-[var(--primary)] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <label htmlFor="sim-caffeine" className="text-[var(--ink-muted)]">Konsumsi Kafein (Cangkir)</label>
                      <span className="font-bold">{simCaffeine} cangkir</span>
                    </div>
                    <input
                      id="sim-caffeine"
                      type="range"
                      min={0}
                      max={INPUT_RANGES.caffeine_cups.max}
                      step={1}
                      value={simCaffeine}
                      onChange={(e) => setSimCaffeine(Number(e.target.value))}
                      className="w-full accent-[var(--primary)] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <label htmlFor="sim-rmssd" className="text-[var(--ink-muted)]">Target RMSSD (Vagal ms)</label>
                      <span className="font-bold">{simRmssd} ms</span>
                    </div>
                    <input
                      id="sim-rmssd"
                      type="range"
                      min={INPUT_RANGES.rmssd_ms.min}
                      max={INPUT_RANGES.rmssd_ms.max}
                      step={INPUT_RANGES.rmssd_ms.step}
                      value={simRmssd}
                      onChange={(e) => setSimRmssd(Number(e.target.value))}
                      className="w-full accent-[var(--primary)] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <label htmlFor="sim-bpm" className="text-[var(--ink-muted)]">Target Heart Rate (BPM)</label>
                      <span className="font-bold">{simBpm} BPM</span>
                    </div>
                    <input
                      id="sim-bpm"
                      type="range"
                      min={INPUT_RANGES.heart_rate_bpm.min}
                      max={INPUT_RANGES.heart_rate_bpm.max}
                      step={INPUT_RANGES.heart_rate_bpm.step}
                      value={simBpm}
                      onChange={(e) => setSimBpm(Number(e.target.value))}
                      className="w-full accent-[var(--primary)] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Simulation Output Comparison */}
                <div className="rounded-xl border hairline-border bg-[var(--bg)]/50 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b hairline-border pb-3">
                      <span className="text-xs font-mono uppercase text-[var(--ink-muted)]">Hasil Simulasi Proyeksi</span>
                      {simLoading && <span className="text-xs font-mono text-[var(--primary)] animate-pulse">Menghitung...</span>}
                    </div>

                    {simResult ? (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">Baseline Stress</span>
                          <p className="font-display font-bold text-xl tabular-nums text-[var(--ink-muted)]">
                            {Math.round(simResult.baseline.stress_score)}
                          </p>
                          <RiskBadge level={simResult.baseline.risk_level} size="sm" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase text-[var(--primary)] font-bold">Simulasi Proyeksi</span>
                          <p className="font-display font-extrabold text-2xl tabular-nums text-[var(--primary)]">
                            {Math.round(simResult.modified.stress_score)}
                            <span className="text-xs font-mono font-bold text-[var(--accent)] ml-2">
                              ({simResult.delta_score > 0 ? `+${simResult.delta_score.toFixed(1)}` : simResult.delta_score.toFixed(1)})
                            </span>
                          </p>
                          <RiskBadge level={simResult.modified.risk_level} size="sm" />
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--ink-muted)]">Geser slider di samping untuk melihat proyeksi perubahan otonom secara instan.</p>
                    )}
                  </div>

                  {simResult?.risk_changed && (
                    <div className="p-3 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Proyeksi berhasil mengubah tingkat risiko ke {simResult.modified.risk_level}!</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Radar Metrics & Top Triggers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 space-y-4">
                <h3 className="font-display font-bold text-base">Radar Otonom Fisiologis</h3>
                <div className="space-y-3 text-sm">
                  {Object.entries(latestScan.result.radar_metrics).map(([key, val]) => (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono uppercase">
                        <span className="text-[var(--ink-muted)]">{key.replace('_', ' ')}</span>
                        <span className="font-bold">{val}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--primary)] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 space-y-4">
                <h3 className="font-display font-bold text-base">Pemicu Utama Terdeteksi</h3>
                <ul className="space-y-3">
                  {latestScan.result.top_triggers.map((trigger, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[var(--ink-muted)] bg-[var(--bg)]/50 p-3 rounded-xl">
                      <span className="w-6 h-6 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shrink-0 font-mono text-xs font-bold">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{trigger}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Trend Chart (Chart.js) */}
            <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">Grafik Tren 14 Hari</h3>
                <span className="text-xs font-mono text-[var(--ink-muted)]">{history.length} pemindaian terekam</span>
              </div>
              <div className="h-72 w-full relative">
                <canvas ref={chartRef} />
              </div>
            </div>

            {/* Export Card Component */}
            <ExportCard scan={latestScan} />

            {/* Disclaimer */}
            <div className="rounded-xl border hairline-border bg-[var(--surface)] p-4 text-xs text-[var(--ink-muted)] flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-[var(--primary)] shrink-0" />
              <span>{NON_DIAGNOSTIC_DISCLAIMER}</span>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
