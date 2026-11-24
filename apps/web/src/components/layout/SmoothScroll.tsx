'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Lenis Smooth Scroll Provider
 * Menghadirkan inersia gulir yang sangat halus (buttery smooth inertia)
 * standar Awwwards tanpa merusak aksis scroll native atau performa perangkat.
 */
export function SmoothScroll() {
  useEffect(() => {
    // Inisialisasi Lenis dengan kurva easing eksponensial lembut
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false,
    });

    // Jalankan loop requestAnimationFrame untuk sinkronisasi render
    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}
