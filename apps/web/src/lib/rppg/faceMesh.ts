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

export interface FaceRoiPolygons {
  forehead: Point2D[];
  leftCheek: Point2D[];
  rightCheek: Point2D[];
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
}

// Poligon landmark MediaPipe FaceMesh berurutan searah jarum jam agar masking rapi & akurat
const FOREHEAD_IDS = [109, 10, 338, 297, 299, 151, 69, 67] as const;
const LEFT_CHEEK_IDS = [118, 119, 100, 205, 187, 123, 50] as const;
const RIGHT_CHEEK_IDS = [347, 348, 329, 425, 411, 352, 280] as const;

interface MinimalLandmarker {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number,
  ) => { faceLandmarks?: Array<Array<{ x: number; y: number }>> };
  close?: () => void;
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
  const x = Math.max(0, Math.floor(minX * width));
  const y = Math.max(0, Math.floor(minY * height));
  const w = Math.max(8, Math.min(width - x, Math.ceil((maxX - minX) * width)));
  const h = Math.max(8, Math.min(height - y, Math.ceil((maxY - minY) * height)));
  return { x, y, w, h };
}

function sampleBoxRgb(
  ctx: CanvasRenderingContext2D,
  box: RoiBox,
): { r: number; g: number; b: number; count: number } {
  const data = ctx.getImageData(box.x, box.y, box.w, box.h).data;
  let r = 0;
  let g = 0;
  let b = 0;
  const count = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
  }
  return { r, g, b, count };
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
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private lastCenter: { x: number; y: number } | null = null;
  private lastTimestampMs = -1;
  private initialized = false;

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
      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm',
      );
      this.landmarker = (await runAsyncFiltered(() =>
        vision.FaceLandmarker.createFromOptions(fileset, {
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
    let rois = {
      forehead: { x: Math.round(w * 0.38), y: Math.round(h * 0.18), w: Math.round(w * 0.24), h: Math.round(h * 0.12) },
      leftCheek: { x: Math.round(w * 0.30), y: Math.round(h * 0.48), w: Math.round(w * 0.14), h: Math.round(h * 0.14) },
      rightCheek: { x: Math.round(w * 0.56), y: Math.round(h * 0.48), w: Math.round(w * 0.14), h: Math.round(h * 0.14) },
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
          rois = {
            forehead: boxFromLandmarks(landmarks, FOREHEAD_IDS, w, h),
            leftCheek: boxFromLandmarks(landmarks, LEFT_CHEEK_IDS, w, h),
            rightCheek: boxFromLandmarks(landmarks, RIGHT_CHEEK_IDS, w, h),
          };
          polygons = {
            forehead: polygonFromLandmarks(landmarks, FOREHEAD_IDS),
            leftCheek: polygonFromLandmarks(landmarks, LEFT_CHEEK_IDS),
            rightCheek: polygonFromLandmarks(landmarks, RIGHT_CHEEK_IDS),
          };
          const nose = landmarks[1];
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
          this.lastCenter = null;
        }
      } catch {
        faceDetected = false;
        polygons = null;
      }
    } else {
      // Jika FaceLandmarker belum berhasil dimuat (mis. offline), gunakan fallback ROI tengah
      faceDetected = true;
      stabilityPct = 85;
    }

    const fRgb = sampleBoxRgb(this.ctx, rois.forehead);
    const lRgb = sampleBoxRgb(this.ctx, rois.leftCheek);
    const rRgb = sampleBoxRgb(this.ctx, rois.rightCheek);
    const totalPixels = Math.max(1, fRgb.count + lRgb.count + rRgb.count);

    const avgR = (fRgb.r + lRgb.r + rRgb.r) / totalPixels;
    const avgG = (fRgb.g + lRgb.g + rRgb.g) / totalPixels;
    const avgB = (fRgb.b + lRgb.b + rRgb.b) / totalPixels;

    const luma = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;
    const brightnessPct = Math.round(Math.max(20, Math.min(100, (luma / 180) * 100)));

    return {
      faceDetected,
      sample: { tMs: timestampMs, r: avgR, g: avgG, b: avgB },
      brightnessPct,
      stabilityPct,
      rois,
      polygons,
    };
  }

  dispose(): void {
    try {
      this.landmarker?.close?.();
    } catch {
      // Abaikan
    }
    this.landmarker = null;
  }
}
