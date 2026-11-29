import { z } from 'zod';

export const planDaySchema = z.object({
  day: z.number().int().min(1).max(7),
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  breathing_technique: z.string().min(1).max(100),
  estimated_minutes: z.number().int().min(1).max(60),
});

export const immediateActionSchema = z.object({
  title: z.string().min(1).max(200),
  technique: z.string().min(1).max(100),
  duration_minutes: z.number().int().min(1).max(60),
  steps: z.array(z.string().min(1)),
  rationale: z.string().min(1),
});

export const uuidSchema = z.string().uuid('Format UUID tidak valid.');

export const createPlanSchema = z.object({
  scan_id: z.string().uuid('scan_id harus berupa UUID yang valid.'),
  source: z.enum(['gemini', 'fallback']),
  immediate_action: immediateActionSchema,
  plan: z
    .array(planDaySchema)
    .length(7, 'Rencana pemulihan harus berisi tepat 7 hari.'),
});

export const patchPlanDaySchema = z.object({
  is_completed: z.boolean(),
});

export type CreatePlanPayload = z.infer<typeof createPlanSchema>;
export type PatchPlanDayPayload = z.infer<typeof patchPlanDaySchema>;
