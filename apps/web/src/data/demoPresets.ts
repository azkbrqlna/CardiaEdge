import type { ScanMetricsInput } from '@/lib/types';

export interface DemoPreset {
  id: string;
  name: string;
  subtitle: string;
  data: ScanMetricsInput;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'student-fight-or-flight',
    name: 'Mahasiswa Begadang (Fight-or-Flight)',
    subtitle: 'Simulasi stres tinggi akibat kurang tidur & kafein',
    data: {
      heart_rate_bpm: 96,
      rmssd_ms: 18.5,
      sdnn_ms: 26.0,
      pnn50_pct: 4.0,
      lf_hf_ratio: 3.8,
      signal_quality: 91,
      irregular_rhythm_flag: false,
      sleep_hours: 4.5,
      caffeine_cups: 3,
      activity_context: 'Kurang Tidur',
    },
  },
  {
    id: 'worker-deadline-strain',
    name: 'Pekerja Tertekan Deadline',
    subtitle: 'Simulasi beban adaptif saat bekerja/belajar intens',
    data: {
      heart_rate_bpm: 82,
      rmssd_ms: 31.0,
      sdnn_ms: 42.0,
      pnn50_pct: 12.0,
      lf_hf_ratio: 2.1,
      signal_quality: 93,
      irregular_rhythm_flag: false,
      sleep_hours: 6.0,
      caffeine_cups: 2,
      activity_context: 'Kerja/Belajar',
    },
  },
  {
    id: 'balanced-rest-and-digest',
    name: 'Kondisi Rileks (Rest-and-Digest)',
    subtitle: 'Simulasi keseimbangan parasimpatetik yang sehat',
    data: {
      heart_rate_bpm: 64,
      rmssd_ms: 58.0,
      sdnn_ms: 72.0,
      pnn50_pct: 34.0,
      lf_hf_ratio: 0.8,
      signal_quality: 96,
      irregular_rhythm_flag: false,
      sleep_hours: 8.0,
      caffeine_cups: 0,
      activity_context: 'Istirahat',
    },
  },
];
