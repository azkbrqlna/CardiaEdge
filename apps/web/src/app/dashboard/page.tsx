'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Camera,
  Sliders,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { EditorialPageShell } from '@/components/landing/EditorialPageShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { DEMO_PRESETS } from '@/data/demoPresets';
import { apiClient } from '@/lib/api';
import { INPUT_RANGES } from '@/lib/constants';
import { mockAnalyze, mockSimulate } from '@/lib/mockApi';
import { remoteStorage } from '@/lib/storage';
import type { ScanMetricsInput, SimulateResponse, StoredScan } from '@/lib/types';

const RISK_STYLES: Record<string, { label: string; badge: string }> = {
  Low: { label: 'Rendah · Stabil', badge: 'bg-[#0FA8A3]/15 text-[#0A3D3A] border-[#0FA8A3]/40' },
  Moderate: { label: 'Sedang · Adaptif', badge: 'bg-amber-500/15 text-amber-900 border-amber-500/40' },
  High: { label: 'Tinggi · Waspada', badge: 'bg-orange-500/15 text-orange-900 border-orange-500/40' },
  Severe: { label: 'Perlu Perhatian', badge: 'bg-[#FF5A52]/15 text-[#991B1B] border-[#FF5A52]/40' },
};

function clampVal(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function DashboardContent() {
  const [scans, setScans] = useState<StoredScan[]>([]);
  const [loading, setLoading] = useState(true);

  const [simInput, setSimInput] = useState<ScanMetricsInput | null>(null);
  const [simResult, setSimResult] = useState<SimulateResponse | null>(null);

  const refreshScans = useCallback(async () => {
    const list = await remoteStorage.listScans(14);
    setScans(list);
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
        if (list[0]) {
          setSimInput({ ...list[0].input });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const latest = scans[0] ?? null;

  // Debounced What-If Simulator (250ms + AbortController)
  useEffect(() => {
    if (!latest || !simInput) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiClient.simulate(
          { baseline: latest.input, modified: simInput },
          controller.signal,
        );
        setSimResult(res);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setSimResult(mockSimulate({ baseline: latest.input, modified: simInput }));
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [latest, simInput]);

  const handleLoadDemoData = async () => {
    const preset = DEMO_PRESETS[0];
    const result = mockAnalyze(preset.data);
    await remoteStorage.saveScan('demo', preset.data, result);
    await refreshScans();
  };

  return (
    <EditorialPageShell
      eyebrow="Analitik Biometrik · HRV & What-If Simulator"
      title={
        <>
          Dashboard{' '}
          <span className="font-editorial italic font-normal text-[#DDEEEC]">
            keseimbangan otonom
          </span>{' '}
          dan simulasi pemulihan.
        </>
      }
      subtitle="Pantau skor stres otonom, keseimbangan saraf simpatetik vs parasimpatetik, metrik HRV, dan uji skenario perbaikan gaya hidup secara real-time."
      headerRight={
        <Link
          href="/scan"
          className="h-11 px-6 rounded-full bg-[#FF5A52] text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-105 transition-all"
        >
          <Camera className="w-4 h-4" aria-hidden="true" />
          <span>Scan Baru</span>
        </Link>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-56 rounded-3xl bg-white/70 border border-[#004B47]/10 animate-pulse"
            />
          ))}
        </div>
      ) : !latest ? (
        <div className="rounded-3xl bg-white p-8 sm:p-12 border border-[#004B47]/15 text-center max-w-2xl mx-auto space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#DDEEEC] mx-auto flex items-center justify-center">
            <Activity className="w-7 h-7 text-[#004B47]" aria-hidden="true" />
          </div>
          <h2 className="font-bold text-2xl">Belum Ada Data Pemindaian</h2>
          <p className="text-sm text-[#0A3D3A]/75 leading-relaxed">
            Lakukan pemindaian 20 detik lewat kamera di PulseCam atau muat contoh data demo untuk
            melihat analisis stres otonom dan What-If Recovery Simulator.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/scan"
              className="h-11 px-6 rounded-full bg-[#FF5A52] text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-105"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Mulai Scan 20 Detik</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLoadDemoData()}
              className="h-11 px-6 rounded-full bg-[#004B47] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#063936] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Muat Contoh Data Demo</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Supportive Professional Help Card when Severe / Irregular */}
          {(latest.result.show_professional_help || latest.result.risk_level === 'Severe') && (
            <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#FF5A52]/40 flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-[#FF5A52] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-bold text-base text-[#0A3D3A]">
                  Pola Ritme &amp; Stres Perlu Perhatian
                </h2>
                <p className="text-xs sm:text-sm text-[#0A3D3A]/80 leading-relaxed">
                  Skor pemulihanmu saat ini menunjukkan beban otonom yang cukup tinggi. Luangkan
                  waktu untuk beristirahat, lakukan teknik pernapasan di Studio Napas, dan
                  pertimbangkan berkonsultasi dengan tenaga kesehatan bila kondisi ini menetap.
                </p>
              </div>
            </div>
          )}

          {/* Top Row: Stress Score + Balance + Radar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Stress Score Card */}
            <div className="lg:col-span-5 rounded-3xl bg-[#004B47] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-[#DDEEEC]/70">
                    Autonomic Stress Score
                  </span>
                  <h2 className="font-editorial font-normal text-3xl mt-1 text-white">
                    {latest.result.profile_name}
                  </h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border bg-white ${
                    RISK_STYLES[latest.result.risk_level]?.badge || ''
                  }`}
                >
                  {RISK_STYLES[latest.result.risk_level]?.label || latest.result.risk_level}
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-mono text-6xl font-bold tabular-nums text-white">
                  {latest.result.stress_score}
                </span>
                <span className="font-mono text-lg text-[#DDEEEC]/70">/100</span>
              </div>

              {/* Sympathetic vs Parasympathetic Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-[#DDEEEC]">
                  <span>Simpatetik (Gas) {latest.result.sympathetic_pct}%</span>
                  <span>Parasimpatetik (Rem) {latest.result.parasympathetic_pct}%</span>
                </div>
                <div className="h-3 rounded-full bg-white/15 overflow-hidden flex">
                  <div
                    className="h-full bg-[#FF5A52] transition-all duration-500"
                    style={{ width: `${latest.result.sympathetic_pct}%` }}
                  />
                  <div
                    className="h-full bg-[#0FA8A3] transition-all duration-500"
                    style={{ width: `${latest.result.parasympathetic_pct}%` }}
                  />
                </div>
              </div>

              <p className="text-xs text-[#DDEEEC]/85 leading-relaxed">
                {latest.result.profile_summary}
              </p>
            </div>

            {/* 6 Biometric Metrics + Triggers */}
            <div className="lg:col-span-7 rounded-3xl bg-white p-7 sm:p-9 border border-[#004B47]/12 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <NumberBadge value="01" />
                  <h2 className="font-editorial font-normal text-2xl text-[#0A3D3A]">
                    Metrik HRV &amp; Sinyal rPPG
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#0A3D3A]/60">
                  {new Date(latest.created_at).toLocaleString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {[
                  { label: 'Heart Rate', val: `${latest.input.heart_rate_bpm}`, unit: 'BPM' },
                  { label: 'RMSSD', val: `${latest.input.rmssd_ms}`, unit: 'ms' },
                  { label: 'SDNN', val: `${latest.input.sdnn_ms}`, unit: 'ms' },
                  { label: 'pNN50', val: `${latest.input.pnn50_pct}`, unit: '%' },
                  { label: 'Rasio LF/HF', val: `${latest.input.lf_hf_ratio}`, unit: 'ratio' },
                  { label: 'Kualitas SQI', val: `${latest.input.signal_quality}`, unit: '%' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="p-4 rounded-2xl bg-[#DDEEEC]/45 border border-[#004B47]/10"
                  >
                    <div className="text-xs text-[#0A3D3A]/70">{m.label}</div>
                    <div className="font-mono text-xl font-bold tabular-nums text-[#004B47] mt-1">
                      {m.val}
                      <span className="text-xs font-normal text-[#0A3D3A]/60 ml-1">{m.unit}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Autonomic Radar Bars */}
              <div className="space-y-3 pt-1">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/70">
                  Kesiapan Otonom
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { label: 'Vagal Tone', value: latest.result.radar_metrics.vagal_tone },
                    { label: 'Keseimbangan', value: latest.result.radar_metrics.autonomic_balance },
                    { label: 'Ketenangan Jantung', value: latest.result.radar_metrics.cardiac_calm },
                    { label: 'Kesiapan Pulih', value: latest.result.radar_metrics.recovery_readiness },
                  ].map((r) => (
                    <div key={r.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span>{r.label}</span>
                        <span className="font-mono tabular-nums">{r.value}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#DDEEEC] overflow-hidden">
                        <div
                          className="h-full bg-[#0FA8A3] rounded-full"
                          style={{ width: `${r.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Triggers */}
              <div className="pt-2 border-t border-[#004B47]/10">
                <div className="text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/70 mb-2">
                  Pemicu Utama Terdeteksi
                </div>
                <ul className="space-y-1.5">
                  {latest.result.top_triggers.map((t) => (
                    <li key={t} className="text-xs sm:text-sm flex items-center gap-2 text-[#0A3D3A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A52] shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* What-If Recovery Simulator */}
          {simInput && (
            <section className="rounded-3xl bg-white p-7 sm:p-9 border border-[#004B47]/12 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <NumberBadge value="02" />
                  <div>
                    <h2 className="font-editorial font-normal text-2xl text-[#0A3D3A] flex items-center gap-2.5">
                      <Sliders className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />
                      <span>What-If Recovery Simulator</span>
                    </h2>
                    <p className="text-xs text-[#0A3D3A]/70">
                      Geser parameter tidur, kafein, dan HRV untuk melihat proyeksi penurunan skor
                      stresmu.
                    </p>
                  </div>
                </div>

                {simResult && (
                  <div
                    aria-live="polite"
                    className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#DDEEEC] border border-[#0FA8A3]/40"
                  >
                    {simResult.delta_score <= 0 ? (
                      <TrendingDown className="w-5 h-5 text-[#0FA8A3]" aria-hidden="true" />
                    ) : (
                      <TrendingUp className="w-5 h-5 text-[#FF5A52]" aria-hidden="true" />
                    )}
                    <div className="text-xs">
                      <span className="text-[#0A3D3A]/70 block">Proyeksi Skor Baru</span>
                      <span className="font-mono font-bold text-base tabular-nums text-[#004B47]">
                        {simResult.modified.stress_score}/100 (
                        {simResult.delta_score > 0 ? `+${simResult.delta_score}` : simResult.delta_score})
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label htmlFor="sim-sleep">Durasi Tidur</label>
                    <span className="font-mono tabular-nums text-[#004B47] font-semibold">
                      {simInput.sleep_hours} jam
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
                              sleep_hours: clampVal(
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

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label htmlFor="sim-caffeine">Kafein</label>
                    <span className="font-mono tabular-nums text-[#004B47] font-semibold">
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
                              caffeine_cups: clampVal(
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

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label htmlFor="sim-rmssd">Target RMSSD</label>
                    <span className="font-mono tabular-nums text-[#004B47] font-semibold">
                      {simInput.rmssd_ms} ms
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
                              rmssd_ms: clampVal(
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

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label htmlFor="sim-bpm">Denyut Jantung</label>
                    <span className="font-mono tabular-nums text-[#004B47] font-semibold">
                      {simInput.heart_rate_bpm} BPM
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
                              heart_rate_bpm: clampVal(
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#004B47]/10">
                <span className="text-xs text-[#0A3D3A]/70">
                  Ingin rencana aksi nyata untuk menurunkan stresmu?
                </span>
                <Link
                  href="/recovery"
                  className="h-10 px-5 rounded-full bg-[#004B47] text-white text-xs font-medium inline-flex items-center gap-2 hover:bg-[#063936]"
                >
                  <span>Buka Protokol Pemulihan 7 Hari</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}
        </>
      )}
    </EditorialPageShell>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
