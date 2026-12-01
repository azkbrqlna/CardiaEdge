import type { DemoPreset } from '@/data/demoPresets';

/**
 * Menghasilkan nilai gelombang BVP sintetis pada waktu `tSec` untuk Mode Demo,
 * meniru puncak sistolik dan takik dikrotik sesuai BPM preset.
 */
export function sampleSyntheticBvp(preset: DemoPreset, tSec: number): number {
  const freqHz = preset.data.heart_rate_bpm / 60;
  const phase = 2 * Math.PI * freqHz * tSec;
  const systolic = Math.sin(phase);
  const dicrotic = 0.35 * Math.sin(phase * 2 + 0.85);
  const respiratoryMod = 1 + 0.08 * Math.sin(2 * Math.PI * 0.22 * tSec);
  return (systolic + dicrotic) * respiratoryMod;
}
