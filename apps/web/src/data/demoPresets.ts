import { AnalysisInput } from '../lib/types';

export interface DemoPreset {
  id: string;
  name: string;
  badge: string;
  subtitle: string;
  data: AnalysisInput;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'preset-mahasiswa-begadang',
    name: 'Mahasiswa Begadang',
    badge: 'Tinggi / Perlu Perhatian',
    subtitle: 'Sering scroll TikTok & video pendek hingga larut malam sebelum tidur',
    data: {
      daily_screen_time_hours: 9.5,
      social_media_hours: 5.5,
      sleep_hours: 5.0,
      late_night_scrolling: 5,
      fomo_score: 8,
      stress_level: 7,
      notifications_per_day: 140,
      primary_platform: 'TikTok',
    },
  },
  {
    id: 'preset-pekerja-sibuk',
    name: 'Pekerja Sibuk',
    badge: 'Sedang',
    subtitle: 'Banyak notifikasi pekerjaan dan interaksi media sosial intensif di sela tugas',
    data: {
      daily_screen_time_hours: 6.5,
      social_media_hours: 3.0,
      sleep_hours: 6.5,
      late_night_scrolling: 2,
      fomo_score: 6,
      stress_level: 5,
      notifications_per_day: 130,
      primary_platform: 'Instagram',
    },
  },
  {
    id: 'preset-pengguna-seimbang',
    name: 'Pengguna Seimbang',
    badge: 'Rendah',
    subtitle: 'Pola tidur terjaga, notifikasi terkontrol, dan penggunaan layar terarah',
    data: {
      daily_screen_time_hours: 3.5,
      social_media_hours: 1.5,
      sleep_hours: 7.5,
      late_night_scrolling: 1,
      fomo_score: 2,
      stress_level: 2,
      notifications_per_day: 40,
      primary_platform: 'YouTube',
    },
  },
];
