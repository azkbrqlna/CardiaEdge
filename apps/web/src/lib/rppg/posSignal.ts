export interface RgbSample {
  /** Timestamp dalam milidetik (mis. performance.now()) */
  tMs: number;
  r: number;
  g: number;
  b: number;
}

export interface UniformSignal {
  sampleRateHz: number;
  values: Float64Array;
}

/**
 * Resampling interpolasi linear dari timestamp tidak seragam ke frekuensi tetap (default 30 Hz).
 */
export function resampleUniform(
  samples: readonly RgbSample[],
  targetRateHz = 30,
): { tMs: Float64Array; r: Float64Array; g: Float64Array; b: Float64Array } {
  const n = samples.length;
  if (n < 2) {
    return {
      tMs: new Float64Array(0),
      r: new Float64Array(0),
      g: new Float64Array(0),
      b: new Float64Array(0),
    };
  }

  const startT = samples[0].tMs;
  const endT = samples[n - 1].tMs;
  const durationSec = (endT - startT) / 1000;
  if (durationSec <= 0) {
    return {
      tMs: new Float64Array(0),
      r: new Float64Array(0),
      g: new Float64Array(0),
      b: new Float64Array(0),
    };
  }

  const count = Math.max(2, Math.floor(durationSec * targetRateHz) + 1);
  const dtMs = 1000 / targetRateHz;
  const tOut = new Float64Array(count);
  const rOut = new Float64Array(count);
  const gOut = new Float64Array(count);
  const bOut = new Float64Array(count);

  let j = 0;
  for (let i = 0; i < count; i++) {
    const t = startT + i * dtMs;
    tOut[i] = t;

    while (j < n - 2 && samples[j + 1].tMs < t) {
      j++;
    }

    const s0 = samples[j];
    const s1 = samples[j + 1];
    const span = s1.tMs - s0.tMs;
    const alpha = span > 0 ? Math.max(0, Math.min(1, (t - s0.tMs) / span)) : 0;

    rOut[i] = s0.r + (s1.r - s0.r) * alpha;
    gOut[i] = s0.g + (s1.g - s0.g) * alpha;
    bOut[i] = s0.b + (s1.b - s0.b) * alpha;
  }

  return { tMs: tOut, r: rOut, g: gOut, b: bOut };
}

/**
 * Algoritma POS (Plane-Orthogonal-to-Skin, Wang et al. 2017):
 * Memproyeksikan kanal RGB ternormalisasi ke bidang ortogonal terhadap variasi intensitas cahaya.
 */
export function computePosSignal(
  r: Float64Array,
  g: Float64Array,
  b: Float64Array,
  sampleRateHz = 30,
  windowSec = 1.6,
): Float64Array {
  const n = r.length;
  const out = new Float64Array(n);
  if (n < 4) return out;

  const winLen = Math.max(8, Math.round(windowSec * sampleRateHz));
  const half = Math.floor(winLen / 2);

  for (let start = 0; start < n; start += half) {
    const end = Math.min(n, start + winLen);
    const len = end - start;
    if (len < 4) continue;

    let meanR = 0;
    let meanG = 0;
    let meanB = 0;
    for (let i = start; i < end; i++) {
      meanR += r[i];
      meanG += g[i];
      meanB += b[i];
    }
    meanR = meanR / len || 1;
    meanG = meanG / len || 1;
    meanB = meanB / len || 1;

    const s1 = new Float64Array(len);
    const s2 = new Float64Array(len);
    let sum1 = 0;
    let sum2 = 0;

    for (let k = 0; k < len; k++) {
      const i = start + k;
      const rn = r[i] / meanR;
      const gn = g[i] / meanG;
      const bn = b[i] / meanB;
      // Proyeksi ortogonal POS
      const v1 = gn - bn;
      const v2 = gn + bn - 2 * rn;
      s1[k] = v1;
      s2[k] = v2;
      sum1 += v1;
      sum2 += v2;
    }

    const m1 = sum1 / len;
    const m2 = sum2 / len;
    let var1 = 0;
    let var2 = 0;
    for (let k = 0; k < len; k++) {
      var1 += (s1[k] - m1) ** 2;
      var2 += (s2[k] - m2) ** 2;
    }
    const std1 = Math.sqrt(var1 / len);
    const std2 = Math.sqrt(var2 / len);
    const alpha = std2 > 1e-8 ? std1 / std2 : 0;

    for (let k = 0; k < len; k++) {
      const h = s1[k] - m1 + alpha * (s2[k] - m2);
      out[start + k] += h;
    }
  }

  return out;
}

/**
 * Hilangkan tren DC / drift lambat (detrending rata-rata bergerak).
 */
export function detrendSignal(signal: Float64Array, windowSamples = 31): Float64Array {
  const n = signal.length;
  const out = new Float64Array(n);
  const half = Math.floor(windowSamples / 2);

  for (let i = 0; i < n; i++) {
    const lo = Math.max(0, i - half);
    const hi = Math.min(n - 1, i + half);
    let sum = 0;
    for (let j = lo; j <= hi; j++) {
      sum += signal[j];
    }
    out[i] = signal[i] - sum / (hi - lo + 1);
  }
  return out;
}

/**
 * Filter biquad IIR orde-2 (zero-phase forward-backward) untuk bandpass 0.7–3.5 Hz (42–210 BPM).
 */
function applyBiquadZeroPhase(
  signal: Float64Array,
  b0: number,
  b1: number,
  b2: number,
  a1: number,
  a2: number,
): Float64Array {
  const n = signal.length;
  if (n < 4) return new Float64Array(signal);

  const forward = new Float64Array(n);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < n; i++) {
    const x0 = signal[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    forward[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }

  const backward = new Float64Array(n);
  x1 = 0;
  x2 = 0;
  y1 = 0;
  y2 = 0;
  for (let i = n - 1; i >= 0; i--) {
    const x0 = forward[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    backward[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }

  return backward;
}

export function bandpassFilter(
  signal: Float64Array,
  sampleRateHz = 30,
  lowCutHz = 0.7,
  highCutHz = 3.5,
): Float64Array {
  // High-pass Butterworth orde-2 pada lowCutHz
  const wHp = (2 * Math.PI * lowCutHz) / sampleRateHz;
  const cosHp = Math.cos(wHp);
  const alphaHp = Math.sin(wHp) / Math.SQRT2;
  const a0Hp = 1 + alphaHp;
  const hp = applyBiquadZeroPhase(
    signal,
    (1 + cosHp) / 2 / a0Hp,
    -(1 + cosHp) / a0Hp,
    (1 + cosHp) / 2 / a0Hp,
    (-2 * cosHp) / a0Hp,
    (1 - alphaHp) / a0Hp,
  );

  // Low-pass Butterworth orde-2 pada highCutHz
  const wLp = (2 * Math.PI * highCutHz) / sampleRateHz;
  const cosLp = Math.cos(wLp);
  const alphaLp = Math.sin(wLp) / Math.SQRT2;
  const a0Lp = 1 + alphaLp;
  return applyBiquadZeroPhase(
    hp,
    (1 - cosLp) / 2 / a0Lp,
    (1 - cosLp) / a0Lp,
    (1 - cosLp) / 2 / a0Lp,
    (-2 * cosLp) / a0Lp,
    (1 - alphaLp) / a0Lp,
  );
}

/**
 * Pipeline penuh POS rPPG: Resampling 30 Hz -> POS -> Detrend -> Bandpass (0.7–3.5 Hz).
 */
export function extractBvpSignal(
  samples: readonly RgbSample[],
  targetRateHz = 30,
): UniformSignal {
  const { r, g, b } = resampleUniform(samples, targetRateHz);
  if (r.length < 15) {
    return { sampleRateHz: targetRateHz, values: new Float64Array(0) };
  }
  const pos = computePosSignal(r, g, b, targetRateHz);
  const detrended = detrendSignal(pos, Math.round(targetRateHz));
  const filtered = bandpassFilter(detrended, targetRateHz, 0.7, 3.5);
  return { sampleRateHz: targetRateHz, values: filtered };
}
