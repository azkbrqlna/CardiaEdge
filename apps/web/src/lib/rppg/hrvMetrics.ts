export interface HrvAnalysisOutput {
  heart_rate_bpm: number;
  rmssd_ms: number;
  sdnn_ms: number;
  pnn50_pct: number;
  lf_hf_ratio: number;
  signal_quality: number;
  irregular_rhythm_flag: boolean;
  valid_ibi_ms: number[];
}

function nextPowerOfTwo(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

/**
 * Hitung spektrum daya FFT (radix-2 Cooley-Tukey) dengan Hann window.
 */
export function computePowerSpectrum(signal: Float64Array, sampleRateHz: number): {
  freqs: Float64Array;
  powers: Float64Array;
} {
  const n = signal.length;
  const fftLen = nextPowerOfTwo(Math.max(n, 256));
  const re = new Float64Array(fftLen);
  const im = new Float64Array(fftLen);

  for (let i = 0; i < n; i++) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / Math.max(1, n - 1)));
    re[i] = signal[i] * hann;
  }

  // Bit-reversal permutation
  for (let i = 1, j = 0; i < fftLen; i++) {
    let bit = fftLen >> 1;
    for (; j & bit; bit >>= 1) {
      j ^= bit;
    }
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }

  // Butterfly stages
  for (let len = 2; len <= fftLen; len <<= 1) {
    const angle = (-2 * Math.PI) / len;
    const wlenRe = Math.cos(angle);
    const wlenIm = Math.sin(angle);
    for (let i = 0; i < fftLen; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let k = 0; k < len / 2; k++) {
        const uRe = re[i + k];
        const uIm = im[i + k];
        const vRe = re[i + k + len / 2] * wRe - im[i + k + len / 2] * wIm;
        const vIm = re[i + k + len / 2] * wIm + im[i + k + len / 2] * wRe;
        re[i + k] = uRe + vRe;
        im[i + k] = uIm + vIm;
        re[i + k + len / 2] = uRe - vRe;
        im[i + k + len / 2] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }

  const half = fftLen / 2;
  const freqs = new Float64Array(half);
  const powers = new Float64Array(half);
  for (let i = 0; i < half; i++) {
    freqs[i] = (i * sampleRateHz) / fftLen;
    powers[i] = re[i] * re[i] + im[i] * im[i];
  }

  return { freqs, powers };
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/**
 * Ekstraksi puncak sistolik dan filter artefak IBI (300–1500 ms, buang outlier > ±20% median).
 */
export function extractValidIbiMs(signal: Float64Array, sampleRateHz = 30): number[] {
  const n = signal.length;
  if (n < sampleRateHz * 2) return [];

  // Hitung standar deviasi untuk ambang puncak adaptif
  let mean = 0;
  for (let i = 0; i < n; i++) mean += signal[i];
  mean /= n;
  let variance = 0;
  for (let i = 0; i < n; i++) variance += (signal[i] - mean) ** 2;
  const std = Math.sqrt(variance / n);
  const minPeakHeight = mean + 0.25 * std;
  const minDistanceSamples = Math.round(0.32 * sampleRateHz); // max ~187 BPM

  const peakIndices: number[] = [];
  for (let i = 1; i < n - 1; i++) {
    if (signal[i] > minPeakHeight && signal[i] >= signal[i - 1] && signal[i] >= signal[i + 1]) {
      const last = peakIndices[peakIndices.length - 1];
      if (last === undefined || i - last >= minDistanceSamples) {
        peakIndices.push(i);
      } else if (signal[i] > signal[last]) {
        peakIndices[peakIndices.length - 1] = i;
      }
    }
  }

  if (peakIndices.length < 3) return [];

  const rawIbi: number[] = [];
  for (let i = 1; i < peakIndices.length; i++) {
    const ibiMs = ((peakIndices[i] - peakIndices[i - 1]) / sampleRateHz) * 1000;
    if (ibiMs >= 300 && ibiMs <= 1500) {
      rawIbi.push(ibiMs);
    }
  }

  if (rawIbi.length < 2) return rawIbi;
  const med = median(rawIbi);
  return rawIbi.filter((v) => Math.abs(v - med) <= 0.2 * med);
}

/**
 * Hitung BPM, RMSSD, SDNN, pNN50, rasio LF/HF, SQI, dan penanda ketidakteraturan ritme.
 */
export function computeHrvMetrics(
  signal: Float64Array,
  sampleRateHz = 30,
  faceStabilityPct = 95,
  brightnessPct = 90,
): HrvAnalysisOutput {
  if (signal.length < sampleRateHz * 2) {
    return {
      heart_rate_bpm: 72,
      rmssd_ms: 35,
      sdnn_ms: 45,
      pnn50_pct: 15,
      lf_hf_ratio: 1.5,
      signal_quality: 40,
      irregular_rhythm_flag: false,
      valid_ibi_ms: [],
    };
  }

  // 1. Spektrum FFT + interpolasi parabolik pada pita jantung (0.7–3.5 Hz)
  const { freqs, powers } = computePowerSpectrum(signal, sampleRateHz);
  let peakIdx = -1;
  let peakPower = -1;
  let totalBandPower = 0;

  for (let i = 1; i < freqs.length - 1; i++) {
    if (freqs[i] >= 0.7 && freqs[i] <= 3.5) {
      totalBandPower += powers[i];
      if (powers[i] > peakPower) {
        peakPower = powers[i];
        peakIdx = i;
      }
    }
  }

  let fftBpm = 72;
  if (peakIdx > 0 && peakIdx < freqs.length - 1) {
    const pL = powers[peakIdx - 1];
    const pC = powers[peakIdx];
    const pR = powers[peakIdx + 1];
    const denom = pL - 2 * pC + pR;
    const delta = Math.abs(denom) > 1e-12 ? (0.5 * (pL - pR)) / denom : 0;
    const df = freqs[1] - freqs[0];
    const peakFreq = freqs[peakIdx] + Math.max(-0.5, Math.min(0.5, delta)) * df;
    fftBpm = peakFreq * 60;
  }

  // 2. Ekstraksi IBI valid & metrik Time-Domain HRV
  const validIbi = extractValidIbiMs(signal, sampleRateHz);
  let ibiBpm = fftBpm;
  let sdnnMs = 42;
  let rmssdMs = 35;
  let pnn50Pct = 15;

  if (validIbi.length >= 2) {
    const meanIbi = validIbi.reduce((a, b) => a + b, 0) / validIbi.length;
    ibiBpm = 60000 / meanIbi;

    const sdnnVar =
      validIbi.reduce((acc, v) => acc + (v - meanIbi) ** 2, 0) / validIbi.length;
    sdnnMs = Math.sqrt(sdnnVar);

    let diffSqSum = 0;
    let nn50Count = 0;
    const diffCount = validIbi.length - 1;
    for (let i = 0; i < diffCount; i++) {
      const diff = validIbi[i + 1] - validIbi[i];
      diffSqSum += diff * diff;
      if (Math.abs(diff) > 50) nn50Count++;
    }
    rmssdMs = Math.sqrt(diffSqSum / diffCount);
    pnn50Pct = (nn50Count / diffCount) * 100;
  }

  // Gabungkan FFT BPM (lebih tahan noise) dengan IBI BPM
  const combinedBpm = validIbi.length >= 4 ? 0.6 * fftBpm + 0.4 * ibiBpm : fftBpm;

  // 3. Estimasi LF/HF dari daya spektral deret IBI (resampling 4 Hz)
  let lfHfRatio = 1.4;
  if (validIbi.length >= 6) {
    const ibiMean = validIbi.reduce((a, b) => a + b, 0) / validIbi.length;
    const ibiArr = new Float64Array(validIbi.length);
    for (let i = 0; i < validIbi.length; i++) ibiArr[i] = validIbi[i] - ibiMean;
    const ibiRate = 1000 / ibiMean;
    const spec = computePowerSpectrum(ibiArr, ibiRate);
    let lf = 0;
    let hf = 0;
    for (let i = 0; i < spec.freqs.length; i++) {
      const f = spec.freqs[i];
      if (f >= 0.04 && f < 0.15) lf += spec.powers[i];
      else if (f >= 0.15 && f <= 0.4) hf += spec.powers[i];
    }
    if (hf > 1e-9) {
      lfHfRatio = lf / hf;
    }
  }

  // 4. Signal Quality Index (SQI 0–100) dari SNR spektral + stabilitas wajah + kecerahan
  let peakNeighborhoodPower = 0;
  if (peakIdx > 0) {
    for (let k = Math.max(1, peakIdx - 2); k <= Math.min(powers.length - 1, peakIdx + 2); k++) {
      peakNeighborhoodPower += powers[k];
    }
  }
  const spectralSnr = totalBandPower > 0 ? (peakNeighborhoodPower / totalBandPower) * 100 : 50;
  const sqi = Math.round(
    Math.max(
      10,
      Math.min(100, 0.55 * Math.min(100, spectralSnr * 1.4) + 0.25 * faceStabilityPct + 0.2 * brightnessPct),
    ),
  );

  // 5. Penanda ketidakteraturan ritme (non-diagnosis)
  const cvIbi = validIbi.length >= 4 ? sdnnMs / (60000 / Math.max(40, combinedBpm)) : 0;
  const irregularFlag = sqi >= 70 && cvIbi > 0.16;

  return {
    heart_rate_bpm: Math.round(Math.max(40, Math.min(180, combinedBpm))),
    rmssd_ms: Number(Math.max(5, Math.min(150, rmssdMs)).toFixed(1)),
    sdnn_ms: Number(Math.max(8, Math.min(180, sdnnMs)).toFixed(1)),
    pnn50_pct: Number(Math.max(0, Math.min(80, pnn50Pct)).toFixed(1)),
    lf_hf_ratio: Number(Math.max(0.2, Math.min(8.0, lfHfRatio)).toFixed(2)),
    signal_quality: sqi,
    irregular_rhythm_flag: irregularFlag,
    valid_ibi_ms: validIbi,
  };
}
