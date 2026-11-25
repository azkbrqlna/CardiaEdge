import type { ActivityContext } from './types';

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
  mode: 'cardiaedge:v1:mode',
  scans: 'cardiaedge:v1:scans',
  protocol: 'cardiaedge:v1:protocol',
  logs: 'cardiaedge:v1:logs',
  theme: 'cardiaedge:v1:theme',
  showRoi: 'cardiaedge:v1:show-roi',
} as const;

export const NON_DIAGNOSTIC_DISCLAIMER =
  'Hasil ini adalah skrining kebugaran berbasis rPPG kamera, bukan diagnosis medis atau pengganti EKG klinis.';
