import { z } from 'zod';
import { INPUT_RANGES } from '../../lib/constants';

export const upsertLogSchema = z.object({
  morning_bpm: z
    .number()
    .min(INPUT_RANGES.heart_rate_bpm.min)
    .max(INPUT_RANGES.heart_rate_bpm.max)
    .nullable()
    .optional(),
  morning_rmssd: z
    .number()
    .min(INPUT_RANGES.rmssd_ms.min)
    .max(INPUT_RANGES.rmssd_ms.max)
    .nullable()
    .optional(),
  mood_score: z.number().int().min(1).max(5).nullable().optional(),
  sleep_hours: z
    .number()
    .min(INPUT_RANGES.sleep_hours.min)
    .max(INPUT_RANGES.sleep_hours.max)
    .nullable()
    .optional(),
  notes: z.string().max(500, 'Catatan maksimal 500 karakter.').nullable().optional(),
});

export type UpsertLogPayload = z.infer<typeof upsertLogSchema>;
