import {
  AnalysisInput,
  AnalysisResult,
  DetoxPlanResponse,
  RadarMetrics,
  RiskLevel,
  SimulateRequest,
  SimulateResponse,
} from './types';

// Perhitungan Radar Metrics deterministik
export function calculateMockRadar(data: AnalysisInput): RadarMetrics {
  let sleep_health = 100;
  if (data.sleep_hours < 7.0) {
    sleep_health = Math.max(0, Math.round(100 - 25 * (7.0 - data.sleep_hours)));
  } else if (data.sleep_hours > 9.0) {
    sleep_health = Math.max(0, Math.round(100 - 25 * (data.sleep_hours - 9.0)));
  }

  const sc_val = 0.6 * (data.daily_screen_time_hours / 14.0) + 0.4 * (data.social_media_hours / 10.0);
  const screen_control = Math.round(100 * Math.max(0, 1.0 - Math.min(1.0, sc_val)));

  const fs_val = 0.5 * (data.notifications_per_day / 200.0) + 0.5 * (data.fomo_score / 10.0);
  const focus_stability = Math.round(100 * Math.max(0, 1.0 - Math.min(1.0, fs_val)));

  const mc_val = 0.6 * ((data.stress_level - 1.0) / 9.0) + 0.4 * (data.late_night_scrolling / 5.0);
  const mental_calm = Math.round(100 * Math.max(0, 1.0 - Math.min(1.0, mc_val)));

  return { sleep_health, screen_control, focus_stability, mental_calm };
}

export function calculateMockTriggers(data: AnalysisInput): string[] {
  const triggers: string[] = [];
  if (data.late_night_scrolling >= 4) triggers.push('Sering scrolling larut malam');
  if (data.sleep_hours < 7.0) triggers.push('Jam tidur di bawah rekomendasi 7 jam');
  if (data.daily_screen_time_hours >= 8.0) triggers.push('Durasi layar harian sangat tinggi');
  if (data.social_media_hours >= 4.0) triggers.push('Waktu media sosial melebihi 4 jam');
  if (data.notifications_per_day >= 120) triggers.push('Notifikasi sangat sering mengganggu');
  if (data.fomo_score >= 7) triggers.push('FOMO tinggi mendorong cek ponsel berulang');
  if (data.stress_level >= 7) triggers.push('Tingkat stres tinggi');

  if (triggers.length === 0) {
    triggers.push('Kebiasaan digitalmu relatif seimbang');
  }
  return triggers.slice(0, 3);
}

export function mockAnalyze(input: AnalysisInput): AnalysisResult {
  const radar = calculateMockRadar(input);
  const triggers = calculateMockTriggers(input);

  const rawScore = 0.3 * radar.sleep_health + 0.25 * radar.screen_control + 0.25 * radar.focus_stability + 0.2 * radar.mental_calm;
  const wellbeing_score = Number(Math.max(0, Math.min(100, rawScore)).toFixed(1));

  let risk_level: RiskLevel = 'Moderate';
  if (wellbeing_score >= 75) risk_level = 'Low';
  else if (wellbeing_score >= 55) risk_level = 'Moderate';
  else if (wellbeing_score >= 35) risk_level = 'High';
  else risk_level = 'Severe';

  if (input.stress_level >= 9 && input.sleep_hours < 4.5 && (risk_level === 'Low' || risk_level === 'Moderate')) {
    risk_level = 'High';
  }

  const show_professional_help = risk_level === 'Severe' || input.stress_level >= 9;

  let persona_id = 4;
  let persona_name = 'Mindful Navigator';
  let persona_summary = 'Memiliki kesadaran dan kontrol yang sehat atas waktu serta pola penggunaan perangkat digital.';

  if (input.late_night_scrolling >= 3 && input.sleep_hours < 6.5) {
    persona_id = 1;
    persona_name = 'Late-Night Doomscroller';
    persona_summary = 'Kebiasaan scrolling larut malam mengurangi durasi tidur dan meningkatkan kelelahan mental.';
  } else if (input.notifications_per_day >= 100 || input.fomo_score >= 7) {
    persona_id = 2;
    persona_name = 'Notification Chaser';
    persona_summary = 'Kerap terdistraksi notifikasi yang memicu FOMO dan dorongan konstan untuk mengecek gawai.';
  } else if (input.daily_screen_time_hours >= 7.5 || input.stress_level >= 7) {
    persona_id = 3;
    persona_name = 'Digital Overwhelmed';
    persona_summary = 'Kelebihan beban waktu layar dan stres memicu kejenuhan digital (digital fatigue).';
  }

  return {
    persona_id,
    persona_name,
    persona_summary,
    wellbeing_score,
    risk_level,
    radar_metrics: radar,
    top_triggers: triggers,
    show_professional_help,
    disclaimer: 'Hasil ini adalah refleksi diri, bukan diagnosis medis.',
  };
}

export function mockSimulate(req: SimulateRequest): SimulateResponse {
  const bRes = mockAnalyze(req.baseline);
  const mRes = mockAnalyze(req.modified);

  return {
    baseline: {
      wellbeing_score: bRes.wellbeing_score,
      risk_level: bRes.risk_level,
      persona_name: bRes.persona_name,
    },
    modified: {
      wellbeing_score: mRes.wellbeing_score,
      risk_level: mRes.risk_level,
      persona_name: mRes.persona_name,
      radar_metrics: mRes.radar_metrics,
    },
    delta_score: Number((mRes.wellbeing_score - bRes.wellbeing_score).toFixed(1)),
    risk_changed: bRes.risk_level !== mRes.risk_level,
  };
}

export function mockGeneratePlan(persona_name: string, platform: string): DetoxPlanResponse {
  return {
    source: 'fallback',
    plan: [
      {
        day: 1,
        title: 'Jam Malam Layar 30 Menit',
        description: `Mulai dengan menjauhkan ponsel 30 menit sebelum tidur, terutama membatasi ${platform}.`,
        offline_alternative: 'Baca buku fisik atau tulis 3 hal yang disyukuri hari ini.',
        estimated_minutes: 30,
        is_completed: false,
      },
      {
        day: 2,
        title: 'Audit & Heningkan Notifikasi',
        description: 'Matikan notifikasi suara dari aplikasi belanja dan media sosial non-esensial.',
        offline_alternative: 'Merapikan meja kerja atau ruang belajar.',
        estimated_minutes: 15,
        is_completed: false,
      },
      {
        day: 3,
        title: 'Zona Meja Makan Bebas Ponsel',
        description: 'Nikmati sarapan atau makan siang tanpa meletakkan ponsel di meja makan.',
        offline_alternative: 'Makan dengan kesadaran penuh (mindful eating) dan rasakan tekstur hidangan.',
        estimated_minutes: 25,
        is_completed: false,
      },
      {
        day: 4,
        title: 'Jeda Mata 20-20-20',
        description: 'Terapkan aturan setiap 20 menit menatap layar, pandang objek 6 meter selama 20 detik.',
        offline_alternative: 'Peregangan ringan untuk otot leher dan pundak.',
        estimated_minutes: 15,
        is_completed: false,
      },
      {
        day: 5,
        title: 'Sesi Fokus Mendalam 45 Menit',
        description: 'Gunakan mode Jangan Ganggu (DND) selama 1 sesi kerja atau belajar tanpa distraksi.',
        offline_alternative: 'Menyelesaikan modul atau mencatat to-do list di kertas.',
        estimated_minutes: 45,
        is_completed: false,
      },
      {
        day: 6,
        title: 'Sore Tanpa Layar',
        description: 'Lepaskan diri dari gawai selama 1 jam di sore hari sebelum waktu istirahat malam.',
        offline_alternative: 'Jalan santai di luar ruangan atau menyiram tanaman.',
        estimated_minutes: 60,
        is_completed: false,
      },
      {
        day: 7,
        title: 'Refleksi Mingguan & Komitmen Baru',
        description: `Bandingkan kejernihan pikiranmu dengan minggu lalu setelah menyeimbangkan waktu di ${platform}.`,
        offline_alternative: 'Menulis jurnal mingguan dan menetapkan ritme hidup sehat ke depan.',
        estimated_minutes: 20,
        is_completed: false,
      },
    ],
  };
}
