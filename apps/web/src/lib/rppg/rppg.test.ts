import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractBvpSignal, type RgbSample } from './posSignal.ts';
import { computeHrvMetrics } from './hrvMetrics.ts';

function generateSyntheticRgbSamples(bpm: number, durationSec = 20, fps = 30): RgbSample[] {
  const freqHz = bpm / 60;
  const totalFrames = durationSec * fps;
  const samples: RgbSample[] = [];

  for (let i = 0; i < totalFrames; i++) {
    const tSec = i / fps;
    const tMs = tSec * 1000;
    const pulse = Math.sin(2 * Math.PI * freqHz * tSec);
    // Simulasi drift pencahayaan lambat 0.15 Hz yang harus ditolak POS + bandpass
    const illuminationDrift = 4.0 * Math.sin(2 * Math.PI * 0.15 * tSec);
    samples.push({
      tMs,
      r: 185 + illuminationDrift + 0.15 * pulse,
      g: 142 + illuminationDrift + 1.2 * pulse,
      b: 120 + illuminationDrift + 0.3 * pulse,
    });
  }
  return samples;
}

describe('rPPG POS & HRV Metrics Engine', () => {
  it('membaca sinyal sintetis 60 BPM (1.0 Hz) dengan galat < 2 BPM', () => {
    const samples = generateSyntheticRgbSamples(60, 20, 30);
    const bvp = extractBvpSignal(samples, 30);
    const metrics = computeHrvMetrics(bvp.values, bvp.sampleRateHz);
    assert.ok(
      Math.abs(metrics.heart_rate_bpm - 60) < 2,
      `Expected ~60 BPM, got ${metrics.heart_rate_bpm}`,
    );
    assert.ok(metrics.signal_quality >= 60, `Expected good SQI, got ${metrics.signal_quality}`);
  });

  it('membaca sinyal sintetis 72 BPM (1.2 Hz) dengan galat < 2 BPM', () => {
    const samples = generateSyntheticRgbSamples(72, 20, 30);
    const bvp = extractBvpSignal(samples, 30);
    const metrics = computeHrvMetrics(bvp.values, bvp.sampleRateHz);
    assert.ok(
      Math.abs(metrics.heart_rate_bpm - 72) < 2,
      `Expected ~72 BPM, got ${metrics.heart_rate_bpm}`,
    );
  });

  it('membaca sinyal sintetis 90 BPM (1.5 Hz) dengan galat < 2 BPM', () => {
    const samples = generateSyntheticRgbSamples(90, 20, 30);
    const bvp = extractBvpSignal(samples, 30);
    const metrics = computeHrvMetrics(bvp.values, bvp.sampleRateHz);
    assert.ok(
      Math.abs(metrics.heart_rate_bpm - 90) < 2,
      `Expected ~90 BPM, got ${metrics.heart_rate_bpm}`,
    );
  });

  it('menghitung RMSSD & SDNN akurat pada deret puncak dengan variabilitas terkontrol', () => {
    // Buat sinyal dengan IBI bergantian 800 ms dan 840 ms (selisih konstan 40 ms -> RMSSD ~ 40 ms, SDNN ~ 20 ms)
    const sampleRate = 30;
    const totalSec = 20;
    const n = sampleRate * totalSec;
    const signal = new Float64Array(n);

    const peakTimesSec: number[] = [];
    let t = 0.5;
    let idx = 0;
    while (t < totalSec - 0.5) {
      peakTimesSec.push(t);
      t += idx % 2 === 0 ? 0.8 : 0.84;
      idx++;
    }

    for (let i = 0; i < n; i++) {
      const ti = i / sampleRate;
      let val = 0;
      for (const tp of peakTimesSec) {
        const dt = ti - tp;
        val += Math.exp(-(dt * dt) / (2 * 0.04 * 0.04));
      }
      signal[i] = val;
    }

    const metrics = computeHrvMetrics(signal, sampleRate);
    assert.ok(
      metrics.rmssd_ms >= 20 && metrics.rmssd_ms <= 65,
      `Expected RMSSD in realistic range around 40ms, got ${metrics.rmssd_ms}`,
    );
    assert.ok(
      metrics.sdnn_ms >= 10 && metrics.sdnn_ms <= 45,
      `Expected SDNN around 20ms, got ${metrics.sdnn_ms}`,
    );
  });
});
