import type { ActivityContext, RiskLevel } from './types';

export const INPUT_RANGES = {
  heart_rate_bpm: { min: 40, max: 180, step: 1 },
  rmssd_ms: { min: 5, max: 150, step: 0.5 },
  sdnn_ms: { min: 8, max: 180, step: 0.5 },
  pnn50_pct: { min: 0, max: 80, step: 0.5 },
  lf_hf_ratio: { min: 0.2, max: 8.0, step: 0.1 },
  sleep_hours: { min: 2, max: 12, step: 0.5 },
  caffeine_cups: { min: 0, max: 8, step: 1 },
} as const;

export const ACTIVITY_CONTEXTS: readonly ActivityContext[] = [
  'Istirahat',
  'Kerja/Belajar',
  'Setelah Kafein',
  'Kurang Tidur',
  'Pasca Olahraga',
] as const;

export const STORAGE_KEYS = {
  theme: 'cardiaedge:v1:theme',
  showRoi: 'cardiaedge:v1:show-roi',
} as const;

export const NON_DIAGNOSTIC_DISCLAIMER =
  'Hasil ini adalah skrining kebugaran berbasis rPPG kamera, bukan diagnosis medis atau pengganti EKG klinis.';

export const RISK_LEVEL_META: Record<
  RiskLevel,
  { label: string; pillClass: string; darkHeroBadge: string; stroke: string }
> = {
  Low: {
    label: 'Rendah · Stabil',
    pillClass: 'bg-[#0FA8A3]/15 text-[#0A3D3A] border-[#0FA8A3]/40',
    darkHeroBadge: 'bg-[#0FA8A3]/20 text-[#DDEEEC] border-[#0FA8A3]/50',
    stroke: '#0FA8A3',
  },
  Moderate: {
    label: 'Sedang · Adaptif',
    pillClass: 'bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-500/40',
    darkHeroBadge: 'bg-amber-400/20 text-amber-100 border-amber-300/40',
    stroke: '#F59E0B',
  },
  High: {
    label: 'Tinggi · Waspada',
    pillClass: 'bg-orange-500/15 text-orange-900 dark:text-orange-200 border-orange-500/40',
    darkHeroBadge: 'bg-orange-400/20 text-orange-100 border-orange-300/40',
    stroke: '#F97316',
  },
  Severe: {
    label: 'Perlu Perhatian',
    pillClass: 'bg-[#FF5A52]/15 text-[#991B1B] dark:text-[#FCA5A5] border-[#FF5A52]/40',
    darkHeroBadge: 'bg-[#FF5A52]/25 text-white border-[#FF5A52]/60',
    stroke: '#FF5A52',
  },
};

export function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
