import { NON_DIAGNOSTIC_DISCLAIMER } from './constants';
import type {
  AnalysisResult,
  AutonomicRadar,
  ImmediateAction,
  PlanDay,
  RecoveryPlanResponse,
  RiskLevel,
  ScanMetricsInput,
  SimulateRequest,
  SimulateResponse,
} from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeRadar(input: ScanMetricsInput): AutonomicRadar {
  const vagal_tone = Math.min(100, Math.round((100 * input.rmssd_ms) / 70));
  const autonomic_balance = Math.round(100 * (1 / (1 + input.lf_hf_ratio / 1.5)));

  let bpmDist = 0;
  if (input.heart_rate_bpm < 55) bpmDist = 55 - input.heart_rate_bpm;
  else if (input.heart_rate_bpm > 75) bpmDist = input.heart_rate_bpm - 75;
  const cardiac_calm = Math.max(0, Math.round(100 - 2.2 * bpmDist));

  const sdnnPart = Math.min(100, (100 * input.sdnn_ms) / 80);
  let sleepDist = 0;
  if (input.sleep_hours < 7) sleepDist = 7 - input.sleep_hours;
  else if (input.sleep_hours > 9) sleepDist = input.sleep_hours - 9;
  const sleepPart = Math.max(0, 100 - 25 * sleepDist);
  const recovery_readiness = Math.round(0.5 * sdnnPart + 0.5 * sleepPart);

  return { vagal_tone, autonomic_balance, cardiac_calm, recovery_readiness };
}

function computeTriggers(input: ScanMetricsInput): string[] {
  const candidates: { severity: number; text: string }[] = [];

  if (input.lf_hf_ratio >= 2.5) {
    candidates.push({
      severity: input.lf_hf_ratio - 2.5,
      text: 'Dominasi saraf simpatetik (mode Fight-or-Flight)',
    });
  }
  if (input.rmssd_ms < 25) {
    candidates.push({
      severity: (25 - input.rmssd_ms) / 5,
      text: 'Variabilitas detak (RMSSD) rendah — tanda kelelahan pemulihan',
    });
  }
  if (input.activity_context !== 'Pasca Olahraga' && input.heart_rate_bpm >= 95) {
    candidates.push({
      severity: (input.heart_rate_bpm - 95) / 10,
      text: 'Denyut jantung istirahat tergolong tinggi',
    });
  }
  if (input.sleep_hours < 6.5) {
    candidates.push({
      severity: 6.5 - input.sleep_hours,
      text: 'Durasi tidur kurang menghambat pemulihan otonom',
    });
  }
  if (input.caffeine_cups >= 3) {
    candidates.push({
      severity: input.caffeine_cups - 2,
      text: 'Asupan kafein tinggi memicu stimulasi jantung',
    });
  }
  if (input.sdnn_ms < 30) {
    candidates.push({
      severity: (30 - input.sdnn_ms) / 6,
      text: 'Daya adaptasi stres keseluruhan (SDNN) menurun',
    });
  }

  if (candidates.length === 0) {
    return ['Keseimbangan saraf otonommu tergolong stabil'];
  }

  return candidates
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 3)
    .map((item) => item.text);
}

export function mockAnalyze(input: ScanMetricsInput): AnalysisResult {
  const sympathetic_pct = Math.round(
    clamp(
      100 *
        (0.65 * (input.lf_hf_ratio / (1 + input.lf_hf_ratio)) +
          0.35 * (1 - Math.min(input.rmssd_ms, 80) / 80)),
      15,
      85,
    ),
  );
  const parasympathetic_pct = 100 - sympathetic_pct;

  const rawStress =
    sympathetic_pct * 0.65 +
    Math.max(0, 7 - input.sleep_hours) * 5.5 +
    input.caffeine_cups * 2.5 +
    Math.max(0, input.heart_rate_bpm - 72) * 0.35 -
    Math.max(0, input.rmssd_ms - 35) * 0.25;

  const stress_score = Number(clamp(rawStress, 5, 96).toFixed(1));

  let risk_level: RiskLevel = 'Low';
  if (stress_score >= 80) risk_level = 'Severe';
  else if (stress_score >= 60) risk_level = 'High';
  else if (stress_score >= 30) risk_level = 'Moderate';

  const isPostWorkout = input.activity_context === 'Pasca Olahraga';
  if (isPostWorkout && risk_level === 'Severe') {
    risk_level = 'High';
  }
  if (
    !isPostWorkout &&
    ((input.activity_context === 'Istirahat' && input.heart_rate_bpm >= 115) ||
      (input.rmssd_ms < 15 && input.sleep_hours < 4.5)) &&
    (risk_level === 'Low' || risk_level === 'Moderate')
  ) {
    risk_level = 'High';
  }

  const show_professional_help =
    risk_level === 'Severe' ||
    (!isPostWorkout && (input.heart_rate_bpm >= 120 || input.heart_rate_bpm < 45)) ||
    input.irregular_rhythm_flag;

  let profile_id = 3;
  let profile_name = 'Rest-and-Digest Balanced';
  let profile_summary =
    'Tonus parasimpatetikmu dominan dengan variabilitas detak jantung sehat, menandakan tubuh berada dalam kondisi pulih dan tenang.';

  if (input.lf_hf_ratio >= 2.8 && input.rmssd_ms < 25) {
    profile_id = 0;
    profile_name = 'Fight-or-Flight Overload';
    profile_summary =
      'Sistem saraf simpatetik dominan dengan variabilitas detak rendah, menandakan tubuh sedang menahan beban stres otonom tinggi.';
  } else if (input.sleep_hours < 5.5 && input.sdnn_ms < 35) {
    profile_id = 1;
    profile_name = 'Exhausted & Depleted';
    profile_summary =
      'Kurang tidur menekan cadangan pemulihan otonom sehingga daya adaptasi detak jantung terhadap stres menurun.';
  } else if (input.caffeine_cups >= 2 || input.heart_rate_bpm >= 80) {
    profile_id = 2;
    profile_name = 'Stimulated & Tense';
    profile_summary =
      'Stimulasi kerja atau kafein menjaga denyut jantung tetap terjaga; jeda pernapasan singkat akan membantu menurunkan ketegangan.';
  }

  return {
    profile_id,
    profile_name,
    profile_summary,
    stress_score,
    sympathetic_pct,
    parasympathetic_pct,
    risk_level,
    radar_metrics: computeRadar(input),
    top_triggers: computeTriggers(input),
    show_professional_help,
    disclaimer: NON_DIAGNOSTIC_DISCLAIMER,
  };
}

export function mockSimulate(req: SimulateRequest): SimulateResponse {
  const baseline = mockAnalyze(req.baseline);
  const modified = mockAnalyze(req.modified);

  return {
    baseline: {
      stress_score: baseline.stress_score,
      risk_level: baseline.risk_level,
      profile_name: baseline.profile_name,
      sympathetic_pct: baseline.sympathetic_pct,
    },
    modified: {
      stress_score: modified.stress_score,
      risk_level: modified.risk_level,
      profile_name: modified.profile_name,
      sympathetic_pct: modified.sympathetic_pct,
      radar_metrics: modified.radar_metrics,
    },
    delta_score: Number((modified.stress_score - baseline.stress_score).toFixed(1)),
    risk_changed: baseline.risk_level !== modified.risk_level,
  };
}

const IMMEDIATE_BY_PROFILE: Record<string, ImmediateAction> = {
  'Fight-or-Flight Overload': {
    title: 'Turunkan Ketegangan dalam 3 Menit',
    technique: 'Cyclic Sighing',
    duration_minutes: 3,
    steps: [
      'Tarik napas melalui hidung hingga paru terasa hampir penuh.',
      'Tarik napas kedua singkat lewat hidung untuk mengisi ruang udara tersisa.',
      'Hembuskan perlahan lewat mulut dua kali lebih lama dari tarikan.',
    ],
    rationale: 'Hembusan napas panjang memicu refleks saraf vagus untuk meredam respons Fight-or-Flight.',
  },
  'Exhausted & Depleted': {
    title: 'Reset Energi Tanpa Kafein Tambahan',
    technique: 'Pernapasan 4-7-8 Ringan',
    duration_minutes: 4,
    steps: [
      'Duduk bersandar rileks dengan bahu turun menjauhi telinga.',
      'Tarik napas tenang 4 detik, tahan lembut 4–7 detik sesuai kenyamanan.',
      'Hembuskan perlahan 8 detik sembari melemaskan rahang.',
    ],
    rationale: 'Memperlambat laju napas membantu menghemat energi simpatetik dan menyiapkan tubuh untuk pemulihan.',
  },
  'Stimulated & Tense': {
    title: 'Stabilkan Fokus & Ritme Jantung',
    technique: 'Box Breathing (4-4-4-4)',
    duration_minutes: 4,
    steps: [
      'Tarik napas lewat hidung selama 4 hitungan.',
      'Tahan napas dengan tenang selama 4 hitungan.',
      'Hembuskan selama 4 hitungan, lalu jeda 4 hitungan sebelum siklus berikutnya.',
    ],
    rationale: 'Ritme napas simetris membantu menyeimbangkan kembali aktivitas simpatetik akibat stimulasi kerja atau kafein.',
  },
  'Rest-and-Digest Balanced': {
    title: 'Jaga Keseimbangan Parasimpatetik',
    technique: 'Coherent Breathing (5-5)',
    duration_minutes: 3,
    steps: [
      'Tarik napas halus selama 5 detik melalui hidung.',
      'Hembuskan perlahan selama 5 detik tanpa memaksa.',
      'Ulangi selama 3 menit sebagai jeda sadar di antara aktivitas.',
    ],
    rationale: 'Frekuensi ~6 napas per menit menjaga koherensi variabilitas detak jantung (HRV) tetap optimal.',
  },
};

export function mockGeneratePlan(profileName: string): RecoveryPlanResponse {
  const immediate_action =
    IMMEDIATE_BY_PROFILE[profileName] ?? IMMEDIATE_BY_PROFILE['Stimulated & Tense'];

  const plan: PlanDay[] = [
    {
      day: 1,
      title: 'Jeda Napas 3 Menit Setelah Scan',
      description: 'Lakukan 6 siklus hembusan napas panjang di Studio Napas tanpa menatap notifikasi.',
      breathing_technique: immediate_action.technique,
      estimated_minutes: 5,
    },
    {
      day: 2,
      title: 'Hidrasi Pagi Sebelum Kafein',
      description: 'Minum 1 gelas air putih dan tunda kopi/teh pekat minimal 60 menit setelah bangun.',
      breathing_technique: 'Coherent Breathing (5-5)',
      estimated_minutes: 5,
    },
    {
      day: 3,
      title: 'Mikro-Jeda Leher & Bahu',
      description: 'Setiap 60 menit belajar atau bekerja, berdiri dan regangkan bahu selama 3 menit.',
      breathing_technique: 'Box Breathing (4-4-4-4)',
      estimated_minutes: 5,
    },
    {
      day: 4,
      title: 'Paparan Cahaya Matahari Pagi',
      description: 'Duduk atau berjalan santai di luar ruangan selama 10 menit untuk menyelaraskan ritme sirkadian.',
      breathing_technique: 'Napas Diafragma Santai',
      estimated_minutes: 10,
    },
    {
      day: 5,
      title: 'Batas Kafein Sore Hari',
      description: 'Hentikan konsumsi minuman berkafein minimal 8 jam sebelum waktu tidur malam.',
      breathing_technique: 'Cyclic Sighing',
      estimated_minutes: 5,
    },
    {
      day: 6,
      title: 'Ritual Tenang 30 Menit Sebelum Tidur',
      description: 'Redupkan lampu kamar dan lakukan pernapasan 4-7-8 ringan untuk menaikkan pemulihan malam.',
      breathing_technique: 'Pernapasan 4-7-8 Ringan',
      estimated_minutes: 10,
    },
    {
      day: 7,
      title: 'Evaluasi Scan Pagi & Refleksi',
      description: 'Lakukan scan PulseCam 20 detik dalam kondisi istirahat pagi dan bandingkan tren RMSSD minggu ini.',
      breathing_technique: 'Coherent Breathing (5-5)',
      estimated_minutes: 5,
    },
  ];

  return {
    source: 'fallback',
    immediate_action,
    plan,
  };
}
