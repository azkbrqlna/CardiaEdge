'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Kanvas gelombang PPG/BVP organik berkecepatan 60fps.
 * Membaca token warna langsung dari CSS variables (--accent, --primary).
 */
export function PulseWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let accentColor = '#B3482C';
    let primaryColor = '#184635';

    const readThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      accentColor = styles.getPropertyValue('--accent').trim() || '#B3482C';
      primaryColor = styles.getPropertyValue('--primary').trim() || '#184635';
    };
    readThemeColors();

    const themeObserver = new MutationObserver(readThemeColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let pointerInfluence = 0;
    let targetInfluence = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.height <= 0) return;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      targetInfluence = relY * 18;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Bentuk gelombang PPG sintetis (puncak sistolik + takik dikrotik)
    const ppgShape = (phase: number) => {
      const p = ((phase % 1) + 1) % 1;
      const systolic = Math.exp(-Math.pow((p - 0.24) / 0.085, 2));
      const dicrotic = 0.42 * Math.exp(-Math.pow((p - 0.48) / 0.11, 2));
      return systolic + dicrotic - 0.25;
    };

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      pointerInfluence += (targetInfluence - pointerInfluence) * 0.06;

      ctx.clearRect(0, 0, width, height);
      if (width === 0 || height === 0) {
        if (!prefersReduced) rafId = window.requestAnimationFrame(draw);
        return;
      }

      const midY = height * 0.56;
      const amp = Math.min(height * 0.16, 68);
      const cycles = width < 640 ? 2.5 : 4.2;

      // Gelombang sekunder (harmonik parasimpatetik halus)
      ctx.beginPath();
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.5;
      for (let x = 0; x <= width; x += 4) {
        const t = x / width;
        const y =
          midY +
          Math.sin(t * Math.PI * 3.5 - elapsed * 0.9) * (amp * 0.35) +
          pointerInfluence * Math.sin(t * Math.PI);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Gelombang utama BVP (Terracotta / Accent)
      ctx.beginPath();
      ctx.strokeStyle = accentColor;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2.2;
      for (let x = 0; x <= width; x += 3) {
        const t = x / width;
        const val = ppgShape(t * cycles - elapsed * 0.45);
        const y = midY - val * amp + pointerInfluence * 0.5 * Math.sin(t * Math.PI);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (prefersReduced) {
      draw(start);
    } else {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full pointer-events-none select-none"
    />
  );
}

