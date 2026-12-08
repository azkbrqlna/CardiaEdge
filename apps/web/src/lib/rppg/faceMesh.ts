import type { RgbSample } from './posSignal';

export interface RoiBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface MeshEdge {
  start: number;
  end: number;
}

export interface FaceBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface FaceRoiPolygons {
  forehead: Point2D[];
  leftCheek: Point2D[];
  rightCheek: Point2D[];
}

export type RoiKey = 'forehead' | 'leftCheek' | 'rightCheek';

export type RoiOcclusionReason =
  | 'ok'
  | 'out_of_frame'
  | 'turned_away'
  | 'too_dark'
  | 'covered';

export interface RoiZoneStatus {
  occluded: boolean;
  reason: RoiOcclusionReason;
  skinRatio: number;
}

export interface FaceMeshTopology {
  tesselation: MeshEdge[];
  contours: MeshEdge[];
}

export interface FaceRoiFrame {
  faceDetected: boolean;
  sample: RgbSample;
  brightnessPct: number;
  stabilityPct: number;
  rois: {
    forehead: RoiBox;
    leftCheek: RoiBox;
    rightCheek: RoiBox;
  };
  /** Poligon ternormalisasi (0..1) mengikuti kontur dahi & kedua pipi untuk masking live */
  polygons: FaceRoiPolygons | null;
  /** Seluruh 468 landmark ternormalisasi MediaPipe untuk jaring biometrik penuh */
  landmarks: Point2D[] | null;
  /** Bounding box wajah ternormalisasi untuk bingkai bidik (reticle) */
  faceBounds: FaceBounds | null;
  /** Status keterbukaan tiap zona vital (dahi, pipi kiri, pipi kanan) */
  roiStatus: Record<RoiKey, RoiZoneStatus>;
  /** Jumlah zona vital yang terbuka bersih (0..3) */
  activeRoiCount: number;
  /** Daftar zona vital yang terdeteksi tertutup/terhalang */
  occludedZones: RoiKey[];
}

// Poligon landmark MediaPipe FaceMesh berurutan searah jarum jam agar masking rapi & akurat
const FOREHEAD_IDS = [109, 10, 338, 297, 299, 151, 69, 67] as const;
const LEFT_CHEEK_IDS = [118, 119, 100, 205, 187, 123, 50] as const;
const RIGHT_CHEEK_IDS = [347, 348, 329, 425, 411, 352, 280] as const;
const NOSE_BRIDGE_IDS = [6, 197, 195, 5, 4] as const;

export const ROI_LABELS_ID: Record<RoiKey, string> = {
  forehead: 'Dahi',
  leftCheek: 'Pipi Kiri',
  rightCheek: 'Pipi Kanan',
};

interface MinimalLandmarker {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number,
  ) => { faceLandmarks?: Array<Array<{ x: number; y: number }>> };
  close?: () => void;
}

export interface PatchStats {
  r: number;
  g: number;
  b: number;
  count: number;
  meanY: number;
  stdY: number;
  meanCb: number;
  meanCr: number;
  skinRatio: number;
  darkRatio: number;
}

/**
 * Evaluasi kualitas kulit & anomali piksel pada patch RGBA suatu ROI menggunakan ruang warna YCbCr.
 * Ruang YCbCr tahan terhadap variasi warna kulit (Fitzpatrick I–VI) & intensitas cahaya ruangan.
 */
export function analyzeRoiPatch(data: Uint8ClampedArray): PatchStats {
  const count = Math.floor(data.length / 4);
  if (count <= 0) {
    return {
      r: 0,
      g: 0,
      b: 0,
      count: 0,
      meanY: 0,
      stdY: 0,
      meanCb: 128,
      meanCr: 128,
      skinRatio: 0,
      darkRatio: 1,
    };
  }

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumY = 0;
  let sumY2 = 0;
  let sumCb = 0;
  let sumCr = 0;
  let skinCount = 0;
  let darkCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    sumR += r;
    sumG += g;
    sumB += b;

    // Konversi BT.601 RGB -> YCbCr
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

    sumY += y;
    sumY2 += y * y;
    sumCb += cb;
    sumCr += cr;

    if (y < 34) {
      darkCount += 1;
    }

    // Rentang krominansi kulit inklusif Fitzpatrick I–VI (Chai & Ngan / Kovac adaptif)
    const isSkin =
      y >= 34 &&
      y <= 246 &&
      cb >= 72 &&
      cb <= 135 &&
      cr >= 129 &&
      cr <= 182 &&
      r >= g * 0.88 &&
      r >= b * 0.9;

    if (isSkin) {
      skinCount += 1;
    }
  }

  const meanY = sumY / count;
  const varianceY = Math.max(0, sumY2 / count - meanY * meanY);

  return {
    r: sumR,
    g: sumG,
    b: sumB,
    count,
    meanY,
    stdY: Math.sqrt(varianceY),
    meanCb: sumCb / count,
    meanCr: sumCr / count,
    skinRatio: skinCount / count,
    darkRatio: darkCount / count,
  };
}

function polygonFromLandmarks(
  landmarks: Array<{ x: number; y: number }>,
  ids: readonly number[],
): Point2D[] {
  const pts: Point2D[] = [];
  for (const id of ids) {
    const pt = landmarks[id];
    if (pt) {
      pts.push({ x: pt.x, y: pt.y });
    }
  }
  return pts;
}

function boxFromLandmarks(
  landmarks: Array<{ x: number; y: number }>,
  ids: readonly number[],
  width: number,
  height: number,
): RoiBox {
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  for (const id of ids) {
    const pt = landmarks[id];
    if (!pt) continue;
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }
  const x = Math.max(0, Math.min(width - 8, Math.floor(minX * width)));
  const y = Math.max(0, Math.min(height - 8, Math.floor(minY * height)));
  const w = Math.max(8, Math.min(width - x, Math.ceil((maxX - minX) * width)));
  const h = Math.max(8, Math.min(height - y, Math.ceil((maxY - minY) * height)));
  return { x, y, w, h };
}

function computeFaceBounds(landmarks: Array<{ x: number; y: number }>): FaceBounds {
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  for (const pt of landmarks) {
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }
  return { minX, minY, maxX, maxY };
}

function isPolygonOutOfFrame(pts: Point2D[]): boolean {
  if (pts.length === 0) return true;
  let edgeCount = 0;
  for (const pt of pts) {
    if (pt.x < 0.015 || pt.x > 0.985 || pt.y < 0.015 || pt.y > 0.985) {
      return true;
    }
    if (pt.x < 0.03 || pt.x > 0.97 || pt.y < 0.03 || pt.y > 0.97) {
      edgeCount += 1;
    }
  }
  return edgeCount / pts.length > 0.35;
}

function sampleBoxStats(ctx: CanvasRenderingContext2D, box: RoiBox): PatchStats {
  const data = ctx.getImageData(box.x, box.y, box.w, box.h).data;
  return analyzeRoiPatch(data);
}

function deduplicateEdges(edges: MeshEdge[]): MeshEdge[] {
  const seen = new Set<string>();
  const unique: MeshEdge[] = [];
  for (const e of edges) {
    const a = Math.min(e.start, e.end);
    const b = Math.max(e.start, e.end);
    const key = `${a}:${b}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push({ start: a, end: b });
    }
  }
  return unique;
}

function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function isHarmlessTfliteInfo(args: unknown[]): boolean {
  const first = args[0];
  return typeof first === 'string' && first.startsWith('INFO: Created TensorFlow Lite');
}

function runSyncFiltered<T>(fn: () => T): T {
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    if (isHarmlessTfliteInfo(args)) return;
    origError.apply(console, args);
  };
  try {
    return fn();
  } finally {
    console.error = origError;
  }
}

async function runAsyncFiltered<T>(fn: () => Promise<T>): Promise<T> {
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    if (isHarmlessTfliteInfo(args)) return;
    origError.apply(console, args);
  };
  try {
    return await fn();
  } finally {
    console.error = origError;
  }
}

export class FaceMeshRoiExtractor {
  private landmarker: MinimalLandmarker | null = null;
  private topology: FaceMeshTopology = { tesselation: [], contours: [] };
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private lastCenter: { x: number; y: number } | null = null;
  private lastTimestampMs = -1;
  private initialized = false;

  // Hysteresis anti-flicker per zona vital (0..8)
  private occlusionStreak: Record<RoiKey, number> = {
    forehead: 0,
    leftCheek: 0,
    rightCheek: 0,
  };
  private latchedOccluded: Record<RoiKey, boolean> = {
    forehead: false,
    leftCheek: false,
    rightCheek: false,
  };
  private latchedReason: Record<RoiKey, RoiOcclusionReason> = {
    forehead: 'ok',
    leftCheek: 'ok',
    rightCheek: 'ok',
  };

  // Referensi EMA tiap ROI saat seluruh wajah bersih (mendeteksi tangan menutupi 1 zona)
  private baselineRef: Record<RoiKey, { y: number; cb: number; cr: number } | null> = {
    forehead: null,
    leftCheek: null,
    rightCheek: null,
  };

  async init(): Promise<boolean> {
    if (this.initialized) return this.landmarker !== null;
    this.initialized = true;

    if (typeof document !== 'undefined') {
      this.canvas = document.createElement('canvas');
      this.canvas.width = 320;
      this.canvas.height = 240;
      this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    }

    try {
      const vision = await import('@mediapipe/tasks-vision');
      const FL = vision.FaceLandmarker;

      // Simpan topologi jaring kulit (kecualikan mata & bibir agar masking bersih dan tipis)
      const rawTesselation = (FL.FACE_LANDMARKS_TESSELATION ?? []) as MeshEdge[];
      const excludedVertices = new Set<number>();
      const excludeGroups = [
        FL.FACE_LANDMARKS_LEFT_EYE ?? [],
        FL.FACE_LANDMARKS_RIGHT_EYE ?? [],
        FL.FACE_LANDMARKS_LEFT_IRIS ?? [],
        FL.FACE_LANDMARKS_RIGHT_IRIS ?? [],
        FL.FACE_LANDMARKS_LIPS ?? [],
      ] as MeshEdge[][];
      for (const group of excludeGroups) {
        for (const edge of group) {
          excludedVertices.add(edge.start);
          excludedVertices.add(edge.end);
        }
      }

      const skinTesselation = rawTesselation.filter(
        (e) => !excludedVertices.has(e.start) && !excludedVertices.has(e.end),
      );
      const rawOval = (FL.FACE_LANDMARKS_FACE_OVAL ?? []) as MeshEdge[];

      this.topology = {
        tesselation: deduplicateEdges(skinTesselation),
        contours: deduplicateEdges(rawOval),
      };

      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm',
      );
      this.landmarker = (await runAsyncFiltered(() =>
        FL.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          },
          runningMode: 'VIDEO',
          numFaces: 1,
        }),
      )) as unknown as MinimalLandmarker;
      return true;
    } catch {
      this.landmarker = null;
      return false;
    }
  }

  getMeshTopology(): FaceMeshTopology {
    return this.topology;
  }

  private resetOcclusionState(): void {
    const keys: RoiKey[] = ['forehead', 'leftCheek', 'rightCheek'];
    for (const k of keys) {
      this.occlusionStreak[k] = 0;
      this.latchedOccluded[k] = false;
      this.latchedReason[k] = 'ok';
      this.baselineRef[k] = null;
    }
  }

  extractFrame(video: HTMLVideoElement, timestampMs: number): FaceRoiFrame | null {
    if (
      !this.canvas ||
      !this.ctx ||
      video.readyState < 2 ||
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      return null;
    }

    const w = this.canvas.width;
    const h = this.canvas.height;
    this.ctx.drawImage(video, 0, 0, w, h);

    let faceDetected = false;
    let stabilityPct = 30;
    let polygons: FaceRoiPolygons | null = null;
    let landmarksOut: Point2D[] | null = null;
    let faceBounds: FaceBounds | null = null;
    let noseBox: RoiBox | null = null;
    let turnedLeftCheek = false;
    let turnedRightCheek = false;

    let rois = {
      forehead: {
        x: Math.round(w * 0.38),
        y: Math.round(h * 0.18),
        w: Math.round(w * 0.24),
        h: Math.round(h * 0.12),
      },
      leftCheek: {
        x: Math.round(w * 0.3),
        y: Math.round(h * 0.48),
        w: Math.round(w * 0.14),
        h: Math.round(h * 0.14),
      },
      rightCheek: {
        x: Math.round(w * 0.56),
        y: Math.round(h * 0.48),
        w: Math.round(w * 0.14),
        h: Math.round(h * 0.14),
      },
    };

    if (this.landmarker) {
      try {
        const ts = Math.max(this.lastTimestampMs + 1, Math.round(timestampMs));
        this.lastTimestampMs = ts;
        const landmarker = this.landmarker;
        const res = runSyncFiltered(() => landmarker.detectForVideo(video, ts));
        const landmarks = res.faceLandmarks?.[0];
        if (landmarks && landmarks.length > 425) {
          faceDetected = true;
          stabilityPct = 92;
          landmarksOut = landmarks.map((pt) => ({ x: pt.x, y: pt.y }));
          faceBounds = computeFaceBounds(landmarks);
          rois = {
            forehead: boxFromLandmarks(landmarks, FOREHEAD_IDS, w, h),
            leftCheek: boxFromLandmarks(landmarks, LEFT_CHEEK_IDS, w, h),
            rightCheek: boxFromLandmarks(landmarks, RIGHT_CHEEK_IDS, w, h),
          };
          noseBox = boxFromLandmarks(landmarks, NOSE_BRIDGE_IDS, w, h);
          polygons = {
            forehead: polygonFromLandmarks(landmarks, FOREHEAD_IDS),
            leftCheek: polygonFromLandmarks(landmarks, LEFT_CHEEK_IDS),
            rightCheek: polygonFromLandmarks(landmarks, RIGHT_CHEEK_IDS),
          };

          // Deteksi kepala menoleh tajam (yaw) sehingga salah satu pipi terhalang
          const nose = landmarks[1];
          const leftOuter = landmarks[234];
          const rightOuter = landmarks[454];
          if (nose && leftOuter && rightOuter) {
            const leftSpan = Math.abs(nose.x - leftOuter.x);
            const rightSpan = Math.abs(rightOuter.x - nose.x);
            if (rightSpan > 0.01 && leftSpan / rightSpan < 0.36) {
              turnedLeftCheek = true;
            }
            if (leftSpan > 0.01 && rightSpan / leftSpan < 0.36) {
              turnedRightCheek = true;
            }
          }

          if (nose && this.lastCenter) {
            const dx = nose.x - this.lastCenter.x;
            const dy = nose.y - this.lastCenter.y;
            const motion = Math.sqrt(dx * dx + dy * dy);
            stabilityPct = Math.round(Math.max(40, Math.min(100, 100 - motion * 1200)));
          }
          if (nose) this.lastCenter = { x: nose.x, y: nose.y };
        } else {
          faceDetected = false;
          stabilityPct = 0;
          polygons = null;
          landmarksOut = null;
          faceBounds = null;
          this.lastCenter = null;
          this.resetOcclusionState();
        }
      } catch {
        faceDetected = false;
        polygons = null;
        landmarksOut = null;
        faceBounds = null;
        this.resetOcclusionState();
      }
    } else {
      // Fallback jika model MediaPipe gagal dimuat (mis. offline)
      faceDetected = true;
      stabilityPct = 85;
    }

    const stats: Record<RoiKey, PatchStats> = {
      forehead: sampleBoxStats(this.ctx, rois.forehead),
      leftCheek: sampleBoxStats(this.ctx, rois.leftCheek),
      rightCheek: sampleBoxStats(this.ctx, rois.rightCheek),
    };
    const noseStats = noseBox ? sampleBoxStats(this.ctx, noseBox) : null;

    // Median referensi pencahayaan & warna wajah untuk mendeteksi bayangan tangan/objek pada 1 zona
    const refLumSamples = [stats.forehead.meanY, stats.leftCheek.meanY, stats.rightCheek.meanY];
    const refCbSamples = [stats.forehead.meanCb, stats.leftCheek.meanCb, stats.rightCheek.meanCb];
    const refCrSamples = [stats.forehead.meanCr, stats.leftCheek.meanCr, stats.rightCheek.meanCr];
    if (noseStats && noseStats.skinRatio >= 0.45) {
      refLumSamples.push(noseStats.meanY);
      refCbSamples.push(noseStats.meanCb);
      refCrSamples.push(noseStats.meanCr);
    }
    const medianY = medianOf(refLumSamples);
    const medianCb = medianOf(refCbSamples);
    const medianCr = medianOf(refCrSamples);

    // Evaluasi oklusi per zona vital + hysteresis anti-kedip
    const keys: RoiKey[] = ['forehead', 'leftCheek', 'rightCheek'];
    const rawReasons: Record<RoiKey, RoiOcclusionReason> = {
      forehead: 'ok',
      leftCheek: 'ok',
      rightCheek: 'ok',
    };

    if (faceDetected) {
      for (const key of keys) {
        const st = stats[key];
        const poly = polygons ? polygons[key] : null;
        let reason: RoiOcclusionReason = 'ok';

        if (poly && isPolygonOutOfFrame(poly)) {
          reason = 'out_of_frame';
        } else if (
          (key === 'leftCheek' && turnedLeftCheek) ||
          (key === 'rightCheek' && turnedRightCheek)
        ) {
          reason = 'turned_away';
        } else if (st.meanY < 34 || st.darkRatio > 0.42) {
          reason = 'too_dark';
        } else {
          // 1) Objek non-kulit (rambut/poni, masker, kacamata, kertas, gelas, tangan gelap)
          const nonSkin = st.skinRatio < 0.42;
          // 2) Variansi tekstur terlalu tinggi (jari/poni/bayangan tajam melintasi area kulit halus)
          const clutteredTexture = st.stdY > 36 && st.skinRatio < 0.78;
          // 3) Lompatan bayangan atau krominansi relatif terhadap bagian wajah lain (tangan dekat wajah)
          const shadowDrop = medianY > 45 && st.meanY < medianY * 0.62 && medianY - st.meanY > 24;
          const brightObject = medianY > 35 && st.meanY > medianY * 1.48 && st.meanY - medianY > 40;
          const chromaShift = Math.hypot(st.meanCb - medianCb, st.meanCr - medianCr) > 17;

          // 4) Perubahan mendadak dibanding baseline bersih sesi ini (menangkap tangan menutupi 1 zona)
          const base = this.baselineRef[key];
          let baselineJump = false;
          if (base && noseStats && noseStats.skinRatio >= 0.45) {
            const globalLightRatio =
              this.baselineRef.forehead && this.baselineRef.leftCheek && this.baselineRef.rightCheek
                ? medianY /
                  Math.max(
                    25,
                    medianOf([
                      this.baselineRef.forehead.y,
                      this.baselineRef.leftCheek.y,
                      this.baselineRef.rightCheek.y,
                    ]),
                  )
                : 1;
            const expectedY = base.y * Math.max(0.75, Math.min(1.25, globalLightRatio));
            const deltaY = Math.abs(st.meanY - expectedY);
            const deltaChroma = Math.hypot(st.meanCb - base.cb, st.meanCr - base.cr);
            baselineJump = (deltaY > 28 && st.stdY > 18) || deltaChroma > 15;
          }

          if (nonSkin || clutteredTexture || shadowDrop || brightObject || chromaShift || baselineJump) {
            reason = 'covered';
          }
        }

        rawReasons[key] = reason;

        if (reason !== 'ok') {
          this.occlusionStreak[key] = Math.min(8, this.occlusionStreak[key] + 1);
          this.latchedReason[key] = reason;
          if (this.occlusionStreak[key] >= 4) {
            this.latchedOccluded[key] = true;
          }
        } else {
          this.occlusionStreak[key] = Math.max(0, this.occlusionStreak[key] - 1);
          if (this.occlusionStreak[key] <= 1) {
            this.latchedOccluded[key] = false;
            this.latchedReason[key] = 'ok';
          }
        }
      }

      // Perbarui baseline EMA hanya saat seluruh 3 zona bersih
      const allCleanNow = keys.every((k) => rawReasons[k] === 'ok');
      if (allCleanNow) {
        const alpha = 0.04;
        for (const k of keys) {
          const st = stats[k];
          const prev = this.baselineRef[k];
          if (!prev) {
            this.baselineRef[k] = { y: st.meanY, cb: st.meanCb, cr: st.meanCr };
          } else {
            this.baselineRef[k] = {
              y: prev.y * (1 - alpha) + st.meanY * alpha,
              cb: prev.cb * (1 - alpha) + st.meanCb * alpha,
              cr: prev.cr * (1 - alpha) + st.meanCr * alpha,
            };
          }
        }
      }
    }

    const roiStatus: Record<RoiKey, RoiZoneStatus> = {
      forehead: {
        occluded: this.latchedOccluded.forehead,
        reason: this.latchedOccluded.forehead ? this.latchedReason.forehead : 'ok',
        skinRatio: Number(stats.forehead.skinRatio.toFixed(2)),
      },
      leftCheek: {
        occluded: this.latchedOccluded.leftCheek,
        reason: this.latchedOccluded.leftCheek ? this.latchedReason.leftCheek : 'ok',
        skinRatio: Number(stats.leftCheek.skinRatio.toFixed(2)),
      },
      rightCheek: {
        occluded: this.latchedOccluded.rightCheek,
        reason: this.latchedOccluded.rightCheek ? this.latchedReason.rightCheek : 'ok',
        skinRatio: Number(stats.rightCheek.skinRatio.toFixed(2)),
      },
    };

    const occludedZones = keys.filter((k) => roiStatus[k].occluded);
    const activeKeys = keys.filter((k) => !roiStatus[k].occluded);
    const activeRoiCount = faceDetected ? activeKeys.length : 0;

    // Fusi RGB adaptif: hanya gabungkan zona vital yang terbuka bersih agar artefak penghalang tidak merusak BVP
    const keysToFuse = activeKeys.length > 0 ? activeKeys : keys;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let totalPixels = 0;
    for (const k of keysToFuse) {
      sumR += stats[k].r;
      sumG += stats[k].g;
      sumB += stats[k].b;
      totalPixels += stats[k].count;
    }
    totalPixels = Math.max(1, totalPixels);

    const avgR = sumR / totalPixels;
    const avgG = sumG / totalPixels;
    const avgB = sumB / totalPixels;

    const luma = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;
    const brightnessPct = Math.round(Math.max(20, Math.min(100, (luma / 180) * 100)));

    // Penalti ringan kestabilan bila hanya 2 dari 3 zona yang terbuka
    if (faceDetected && activeRoiCount === 2) {
      stabilityPct = Math.max(40, stabilityPct - 12);
    }

    return {
      faceDetected,
      sample: { tMs: timestampMs, r: avgR, g: avgG, b: avgB },
      brightnessPct,
      stabilityPct,
      rois,
      polygons,
      landmarks: landmarksOut,
      faceBounds,
      roiStatus,
      activeRoiCount,
      occludedZones,
    };
  }

  dispose(): void {
    try {
      this.landmarker?.close?.();
    } catch {
      // Abaikan
    }
    this.landmarker = null;
    this.resetOcclusionState();
  }
}
