import { z } from 'zod';
import { INPUT_RANGES } from '../../lib/constants';

export const scanModes = ['camera', 'demo'] as const;

export const scanMetricsSchema = z.object({
  heart_rate_bpm: z.number().min(INPUT_RANGES.heart_rate_bpm.min).max(INPUT_RANGES.heart_rate_bpm.max),
  rmssd_ms: z.number().min(INPUT_RANGES.rmssd_ms.min).max(INPUT_RANGES.rmssd_ms.max),
  sdnn_ms: z.number().min(INPUT_RANGES.sdnn_ms.min).max(INPUT_RANGES.sdnn_ms.max),
  pnn50_pct: z.number().min(INPUT_RANGES.pnn50_pct.min).max(INPUT_RANGES.pnn50_pct.max),
  lf_hf_ratio: z.number().min(INPUT_RANGES.lf_hf_ratio.min).max(INPUT_RANGES.lf_hf_ratio.max),
  signal_quality: z.number().min(0).max(100),
  irregular_rhythm_flag: z.boolean(),
  sleep_hours: z.number().min(INPUT_RANGES.sleep_hours.min).max(INPUT_RANGES.sleep_hours.max),
  caffeine_cups: z.number().min(0).max(8),
  activity_context: z.enum([
    'Istirahat',
    'Kerja/Belajar',
    'Setelah Kafein',
    'Kurang Tidur',
    'Pasca Olahraga',
  ]),
});

export const scanModeSchema = z.enum(scanModes);

export const autonomicRadarSchema = z.object({
  vagal_tone: z.number(),
  autonomic_balance: z.number(),
  cardiac_calm: z.number(),
  recovery_readiness: z.number(),
});

export const analysisResultSchema = z.object({
  profile_id: z.number().int(),
  profile_name: z.string().min(1),
  profile_summary: z.string(),
  stress_score: z.number().min(0).max(100),
  sympathetic_pct: z.number().min(0).max(100),
  parasympathetic_pct: z.number().min(0).max(100),
  risk_level: z.enum(['Low', 'Moderate', 'High', 'Severe']),
  radar_metrics: autonomicRadarSchema,
  top_triggers: z.array(z.string()),
  show_professional_help: z.boolean(),
  disclaimer: z.string().optional().default(''),
});

export const createScanApiSchema = z.object({
  scan_mode: scanModeSchema,
  input: scanMetricsSchema,
  result: analysisResultSchema,
});

export type ScansInputPayload = z.infer<typeof scanMetricsSchema>;
export type CreateScanPayload = z.infer<typeof createScanApiSchema>;
