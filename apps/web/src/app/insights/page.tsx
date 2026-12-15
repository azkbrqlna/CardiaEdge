'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Activity, Camera, Cpu, Sliders } from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppWorkspaceShell } from '@/components/layout/AppWorkspaceShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { computePowerSpectrum } from '@/lib/rppg/hrvMetrics';
import { extractBvpSignal, type RgbSample } from '@/lib/rppg/posSignal';
import { remoteStorage } from '@/lib/storage';
import type { StoredScan } from '@/lib/types';

type ViewMode = 'simple' | 'scientific';

// Metrik evaluasi aktual dari apps/api/app/models/metrics.json (model_version: 2026-12-13)
const FEATURE_IMPORTANCE = [
  {
    label: 'Rasio LF/HF (Simpatetik / Parasimpatetik)',
    simpleLabel: 'Keseimbangan saraf tegang vs rileks',
    pct: 66.3,
  },
  {
    label: 'Konteks Aktivitas',
    simpleLabel: 'Aktivitas sebelum memindai',
    pct: 11.1,
  },
  {
    label: 'RMSSD (Variabilitas Vagal)',
    simpleLabel: 'Kecepatan tubuh kembali tenang',
    pct: 10.1,
  },
  {
    label: 'Durasi Tidur Semalam',
    simpleLabel: 'Kualitas & durasi tidurmu',
    pct: 5.9,
  },
  {
    label: 'Denyut Jantung (BPM)',
    simpleLabel: 'Kecepatan detak jantung',
    pct: 2.1,
  },
  {
    label: 'Asupan Kafein (Cangkir)',
    simpleLabel: 'Stimulasi kopi atau teh harian',
    pct: 1.0,
  },
] as const;

const MODEL_STATS = [
  { label: 'Random Forest R²', value: '0.9634', note: 'Train 0.9702 · Linear 0.9403' },
  { label: 'Test MAE', value: '4.61', note: 'Train 4.06 · Skala 0–100' },
  { label: 'External SWELL R²', value: '0.9616', note: '3.300 data unseen' },
  { label: 'K-Means Silhouette', value: '0.4263', note: '4 profil otonom' },
] as const;

function buildFftSpectrumPoints(targetBpm: number, noiseLevel: number) {
  const fps = 30;
  const durationSec = 16;
  const total = fps * durationSec;
  const freqHz = targetBpm / 60;
  const samples: RgbSample[] = [];

  for (let i = 0; i < total; i++) {
    const tSec = i / fps;
    const pulse = Math.sin(2 * Math.PI * freqHz * tSec);
    const drift = 3.5 * Math.sin(2 * Math.PI * 0.18 * tSec);
    const motionNoise =
      noiseLevel *
      (0.45 * Math.sin(2 * Math.PI * 2.8 * tSec) + 0.35 * Math.sin(2 * Math.PI * 0.4 * tSec));
    samples.push({
      tMs: tSec * 1000,
      r: 185 + drift + motionNoise + 0.15 * pulse,
      g: 142 + drift + motionNoise + 1.2 * pulse,
      b: 120 + drift + motionNoise + 0.3 * pulse,
    });
  }

  const bvp = extractBvpSignal(samples, fps);
  const { freqs, powers } = computePowerSpectrum(bvp.values, bvp.sampleRateHz);

  const band: { freq: number; power: number }[] = [];
  let maxPower = 1e-9;
  let peakFreq = freqHz;

  for (let i = 0; i < freqs.length; i++) {
    if (freqs[i] >= 0.65 && freqs[i] <= 3.2) {
      band.push({ freq: freqs[i], power: powers[i] });
      if (powers[i] > maxPower) {
        maxPower = powers[i];
        peakFreq = freqs[i];
      }
    }
  }

  return {
    points: band.map((p) => ({ freq: p.freq, norm: p.power / maxPower })),
    peakFreq,
    detectedBpm: Math.round(peakFreq * 60),
  };
}

function InsightsContent() {
  const [viewMode, setViewMode] = useState<ViewMode>('simple');
  const [scans, setScans] = useState<StoredScan[]>([]);
  const [testBpm, setTestBpm] = useState(72);
  const [noiseLevel, setNoiseLevel] = useState(0.35);

  useEffect(() => {
    let active = true;
    remoteStorage
      .listScans(14)
      .then((list) => {
        if (!active) return;
        setScans(list);
        if (list[0]) {
          setTestBpm(Math.round(list[0].input.heart_rate_bpm));
        }
      })
      .catch(() => {
        // Abaikan jika belum ada scan
      });
    return () => {
      active = false;
    };
  }, []);

  const spectrum = useMemo(
    () => buildFftSpectrumPoints(testBpm, noiseLevel),
    [testBpm, noiseLevel],
  );

  // Korelasi kebiasaan pribadi nyata dari tabel scans user
  const correlations = useMemo(() => {
    if (scans.length < 2) return null;
    const goodSleep = scans.filter((s) => s.input.sleep_hours >= 7);
    const lowSleep = scans.filter((s) => s.input.sleep_hours < 7);
    const lowCaf = scans.filter((s) => s.input.caffeine_cups <= 1);
    const highCaf = scans.filter((s) => s.input.caffeine_cups >= 2);

    const avg = (arr: StoredScan[], pick: (s: StoredScan) => number) =>
      arr.length > 0 ? arr.reduce((a, b) => a + pick(b), 0) / arr.length : null;

    return {
      goodSleepRmssd: avg(goodSleep, (s) => s.input.rmssd_ms),
      lowSleepRmssd: avg(lowSleep, (s) => s.input.rmssd_ms),
      goodSleepStress: avg(goodSleep, (s) => s.result.stress_score),
      lowSleepStress: avg(lowSleep, (s) => s.result.stress_score),
      lowCafBpm: avg(lowCaf, (s) => s.input.heart_rate_bpm),
      highCafBpm: avg(highCaf, (s) => s.input.heart_rate_bpm),
    };
  }, [scans]);

  // SVG path untuk FFT Power Spectrum
  const svgW = 640;
  const svgH = 190;
  const padX = 28;
  const padY = 20;
  const innerW = svgW - padX * 2;
  const innerH = svgH - padY * 2;

  const toX = (f: number) => padX + ((f - 0.65) / (3.2 - 0.65)) * innerW;
  const toY = (norm: number) => padY + innerH - norm * innerH;

  const pathD = spectrum.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.freq).toFixed(1)} ${toY(p.norm).toFixed(1)}`)
    .join(' ');
  const areaD =
    spectrum.points.length > 1
      ? `${pathD} L ${toX(spectrum.points[spectrum.points.length - 1].freq).toFixed(1)} ${(svgH - padY).toFixed(1)} L ${toX(spectrum.points[0].freq).toFixed(1)} ${(svgH - padY).toFixed(1)} Z`
      : '';

  const peakX = toX(spectrum.peakFreq);

  return (
    <AppWorkspaceShell
      eyebrow={
        viewMode === 'simple'
          ? 'Wawasan Pribadi · Mudah Dipahami'
          : 'Glass-Box AI · Transparansi DSP & Model ML'
      }
      title={
        viewMode === 'simple' ? (
          <>
            Pahami pola tubuhmu{' '}
            <span className="font-editorial italic font-normal text-[#004B47]">tanpa istilah rumit</span>.
          </>
        ) : (
          <>
            Lab Sinyal rPPG &amp;{' '}
            <span className="font-editorial italic font-normal text-[#004B47]">Explainable AI</span>.
          </>
        )
      }
      subtitle={
        viewMode === 'simple'
          ? 'Ringkasan pengaruh tidur, kafein, dan cara kamera membaca detak jantungmu dalam bahasa sehari-hari.'
          : 'Buktikan langsung bagaimana pipeline POS + Bandpass + FFT mengekstrak frekuensi jantung dan bobot fitur Random Forest menentukan skor stres.'
      }
      headerRight={
        <div
          role="tablist"
          aria-label="Mode tampilan Wawasan & Sains"
          className="w-full md:w-auto grid grid-cols-2 md:inline-flex p-1 rounded-full bg-[#004B47]/[0.08]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'simple'}
            onClick={() => setViewMode('simple')}
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'simple'
                ? 'bg-[#004B47] text-white'
                : 'text-[#0A3D3A]/75 hover:text-[#0A3D3A]'
            }`}
          >
            Ringkas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'scientific'}
            onClick={() => setViewMode('scientific')}
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'scientific'
                ? 'bg-[#004B47] text-white'
                : 'text-[#0A3D3A]/75 hover:text-[#0A3D3A]'
            }`}
          >
            Detail Ilmiah
          </button>
        </div>
      }
    >
      {viewMode === 'simple' ? (
        /* ==================== MODE RINGKAS ==================== */
        <div
          key="mode-simple"
          className="space-y-12 animate-[editorialReveal_450ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          {/* 1. Penjelasan Ramah Cara Kerja Kamera */}
          <section className="rounded-3xl bg-[#004B47] text-white p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-[#5EEAD4]">
                <Activity className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kenapa Kamera Bisa Baca Detak Jantung?</span>
              </div>
              <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-white">
                Setiap detak jantung mengubah warna kulit wajah secara sangat halus.
              </h2>
              <p className="text-sm text-[#DDEEEC]/85 leading-relaxed">
                Saat jantung memompa darah ke wajah, kulit di dahi dan pipi menyerap sedikit lebih
                banyak cahaya hijau. Mata manusia tidak melihatnya, tapi kamera 30 fps di laptop atau
                HP bisa menangkap ritme itu selama 20 detik, sepenuhnya di browser tanpa video
                pernah dikirim ke server.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                href="/scan"
                className="h-11 px-5 rounded-full bg-[#C9382E] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Coba Scan 20 Detik</span>
              </Link>
              <button
                type="button"
                onClick={() => setViewMode('scientific')}
                className="h-11 px-5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-medium inline-flex items-center justify-center gap-2 hover:bg-white/15 cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
                <span>Lihat Detail Ilmiah (FFT &amp; ML)</span>
              </button>
            </div>
          </section>

          {/* 2. Dua Kolom Bahasa Manusia: Faktor Penentu Stres + Kebiasaan Pribadi */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <section className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3.5">
                <NumberBadge value="01" />
                <div>
                  <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                    Apa yang Paling Memengaruhi Skor Stresmu?
                  </h2>
                  <p className="text-xs text-[#0A3D3A]/70">
                    Urutan faktor dari yang paling besar dampaknya menurut model AI CardiaEdge.
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-1">
                {FEATURE_IMPORTANCE.map((item) => (
                  <div key={item.simpleLabel} className="space-y-1.5">
                    <div className="flex justify-between text-xs sm:text-sm font-medium text-[#0A3D3A]">
                      <span>{item.simpleLabel}</span>
                      <span className="font-mono tabular-nums font-bold text-[#004B47]">
                        {item.pct}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#004B47]/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0FA8A3]"
                        style={{ width: `${Math.min(100, item.pct * 1.35)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 lg:border-l lg:border-[#004B47]/12 lg:pl-10 space-y-5">
              <div className="flex items-center gap-3.5">
                <NumberBadge value="02" />
                <div>
                  <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                    Pengaruh Tidur &amp; Kafein pada Tubuhmu
                  </h2>
                  <p className="text-xs text-[#0A3D3A]/70">
                    Dirangkum otomatis dari {scans.length} riwayat scan di akunmu.
                  </p>
                </div>
              </div>

              {!correlations ? (
                <div className="py-6 border-y border-[#004B47]/12 space-y-3">
                  <p className="text-xs sm:text-sm text-[#0A3D3A]/75 leading-relaxed">
                    Lakukan minimal <strong>2 kali scan</strong> (misalnya pagi saat cukup tidur dan
                    sore setelah kerja/kopi) agar kami bisa membandingkan pola tubuhmu secara
                    otomatis.
                  </p>
                  <Link
                    href="/scan"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#004B47] hover:underline"
                  >
                    <Activity className="w-3.5 h-3.5 text-[#0FA8A3]" aria-hidden="true" />
                    <span>Mulai Scan Sekarang</span>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#004B47]/12 border-y border-[#004B47]/12 text-xs sm:text-sm">
                  <div className="py-4 space-y-1">
                    <div className="font-semibold text-[#0A3D3A]">Saat Tidur Cukup (≥ 7 jam)</div>
                    <p className="text-xs text-[#0A3D3A]/70">
                      {correlations.goodSleepStress !== null
                        ? `Rata-rata skor stresmu ${Math.round(correlations.goodSleepStress)}/100 dengan daya pulih ${correlations.goodSleepRmssd?.toFixed(1)} ms.`
                        : 'Belum ada rekaman scan dengan tidur ≥ 7 jam.'}
                    </p>
                  </div>
                  <div className="py-4 space-y-1">
                    <div className="font-semibold text-[#0A3D3A]">Saat Kurang Tidur (&lt; 7 jam)</div>
                    <p className="text-xs text-[#0A3D3A]/70">
                      {correlations.lowSleepStress !== null
                        ? `Rata-rata skor stresmu ${Math.round(correlations.lowSleepStress)}/100 dengan daya pulih ${correlations.lowSleepRmssd?.toFixed(1)} ms.`
                        : 'Belum ada rekaman scan dengan tidur < 7 jam.'}
                    </p>
                  </div>
                  <div className="py-4 space-y-1">
                    <div className="font-semibold text-[#0A3D3A]">Efek Kafein pada Detak Jantung</div>
                    <p className="text-xs text-[#0A3D3A]/70">
                      Kafein rendah:{' '}
                      <strong>
                        {correlations.lowCafBpm !== null ? `${Math.round(correlations.lowCafBpm)} BPM` : '-'}
                      </strong>{' '}
                      · Kafein ≥ 2 cangkir:{' '}
                      <strong>
                        {correlations.highCafBpm !== null ? `${Math.round(correlations.highCafBpm)} BPM` : '-'}
                      </strong>
                    </p>
                  </div>
                </div>
              )}

            </section>
          </div>
        </div>
      ) : (
        /* ==================== MODE DETAIL ILMIAH ==================== */
        <div
          key="mode-scientific"
          className="space-y-12 animate-[editorialReveal_450ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          {/* 1. LIVE INTERACTIVE FFT POWER SPECTRUM STAGE */}
          <section className="rounded-3xl bg-[#004B47] text-white p-5 sm:p-8 lg:p-10 space-y-5 sm:space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-[#5EEAD4]">
                  <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Simulasi Langsung Engine POS + Bandpass (0.7–3.5 Hz) + FFT</span>
                </div>
                <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-white">
                  Spektrum Daya Frekuensi Jantung
                </h2>
                <p className="text-xs sm:text-sm text-[#DDEEEC]/80 leading-relaxed">
                  Geser target BPM atau tambahkan derau gerak, lalu engine DSP asli di browser
                  menghitung ulang proyeksi POS dan FFT secara real-time untuk mengunci puncak
                  frekuensi dominan.
                </p>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-left lg:text-right shrink-0">
                <div className="text-[10px] font-mono uppercase text-[#DDEEEC]/70">Puncak FFT</div>
                <div className="font-mono text-lg sm:text-xl font-bold tabular-nums text-[#5EEAD4]">
                  {spectrum.peakFreq.toFixed(2)} Hz · {spectrum.detectedBpm} BPM
                </div>
              </div>
            </div>

            <div className="pt-2 overflow-hidden">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-44 sm:h-56"
                role="img"
                aria-label={`Spektrum FFT mendeteksi puncak ${spectrum.peakFreq.toFixed(2)} Hz atau ${spectrum.detectedBpm} BPM`}
              >
                <defs>
                  <linearGradient id="fftArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0FA8A3" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#0FA8A3" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[0.8, 1.2, 1.6, 2.0, 2.5, 3.0].map((f) => {
                  const x = toX(f);
                  return (
                    <g key={f}>
                      <line
                        x1={x}
                        y1={padY}
                        x2={x}
                        y2={svgH - padY}
                        stroke="rgba(255,255,255,0.10)"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={x}
                        y={svgH - 4}
                        textAnchor="middle"
                        fill="rgba(221,238,236,0.65)"
                        fontSize="9.5"
                        fontFamily="monospace"
                      >
                        {f.toFixed(1)}Hz ({Math.round(f * 60)})
                      </text>
                    </g>
                  );
                })}
                {areaD && <path d={areaD} fill="url(#fftArea)" />}
                {pathD && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#0FA8A3"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                )}
                <line
                  x1={peakX}
                  y1={padY}
                  x2={peakX}
                  y2={svgH - padY}
                  stroke="#FF5A52"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <circle cx={peakX} cy={padY} r="4.5" fill="#FF5A52" />
              </svg>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/12">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="fft-bpm" className="text-[#DDEEEC]/85 inline-flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-[#0FA8A3]" aria-hidden="true" />
                    <span>Frekuensi Sinyal Uji (BPM)</span>
                  </label>
                  <span className="font-mono font-bold tabular-nums">{testBpm} BPM</span>
                </div>
                <input
                  id="fft-bpm"
                  type="range"
                  min={50}
                  max={140}
                  step={1}
                  value={testBpm}
                  onChange={(e) => setTestBpm(Number(e.target.value))}
                  className="w-full accent-[#0FA8A3]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="fft-noise" className="text-[#DDEEEC]/85">
                    Injeksi Derau Gerak &amp; Cahaya
                  </label>
                  <span className="font-mono font-bold tabular-nums">
                    {Math.round(noiseLevel * 100)}%
                  </span>
                </div>
                <input
                  id="fft-noise"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={noiseLevel}
                  onChange={(e) => setNoiseLevel(Number(e.target.value))}
                  className="w-full accent-[#FF5A52]"
                />
              </div>
            </div>
          </section>

          {/* 2. MODEL EVALUATION STRIP (ACTUAL metrics.json) */}
          <section
            aria-label="Evaluasi Model Machine Learning"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-0 lg:border-y lg:border-[#004B47]/12 lg:divide-x lg:divide-[#004B47]/10"
          >
            {MODEL_STATS.map((st) => (
              <div
                key={st.label}
                className="p-4 sm:p-5 lg:py-6 lg:px-6 rounded-2xl lg:rounded-none border lg:border-0 border-[#004B47]/12 bg-white/70 lg:bg-transparent space-y-1"
              >
                <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#0A3D3A]/60">
                  {st.label}
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#004B47]">
                  {st.value}
                </div>
                <div className="text-[11px] text-[#0A3D3A]/60">{st.note}</div>
              </div>
            ))}
          </section>

          {/* 3. PERMUTATION IMPORTANCE */}
          <section className="space-y-6">
            <div className="flex items-center gap-3.5">
              <NumberBadge value="01" />
              <div>
                <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                  Explainable AI · Permutation Importance
                </h2>
                <p className="text-xs text-[#0A3D3A]/70">
                  Kontribusi aktual tiap fitur pada model RandomForestRegressor (dataset SWELL-KW HRV).
                </p>
              </div>
            </div>

            <div className="space-y-4 max-w-3xl">
              {FEATURE_IMPORTANCE.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-[#0A3D3A]">
                    <span>{item.label}</span>
                    <span className="font-mono tabular-nums font-bold text-[#004B47]">
                      {item.pct}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#004B47]/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0FA8A3]"
                      style={{ width: `${Math.min(100, item.pct * 1.35)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </AppWorkspaceShell>
  );
}

export default function InsightsPage() {
  return (
    <RequireAuth>
      <InsightsContent />
    </RequireAuth>
  );
}
