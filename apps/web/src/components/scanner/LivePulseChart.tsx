'use client';

import React, { useEffect, useImperativeHandle, useRef } from 'react';
import {
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
} from 'chart.js';
import { Maximize2, Minimize2 } from 'lucide-react';

Chart.register(LineController, LineElement, PointElement, LinearScale, Filler);

export interface LivePulseChartHandle {
  pushPoint: (value: number) => void;
  reset: () => void;
}

interface LivePulseChartProps {
  bufferSize?: number;
  projectorMode: boolean;
  onToggleProjector: () => void;
  scanning: boolean;
  bpm: number | null;
}

export const LivePulseChart = React.forwardRef<LivePulseChartHandle, LivePulseChartProps>(
  function LivePulseChart(
    { bufferSize = 150, projectorMode, onToggleProjector, scanning, bpm },
    ref,
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart<'line', number[], number> | null>(null);
    const dataRef = useRef<number[]>(new Array(bufferSize).fill(0));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const labels = Array.from({ length: bufferSize }, (_, i) => i);
      const chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              data: dataRef.current,
              borderColor: scanning ? '#FF5A52' : '#0FA8A3',
              backgroundColor: scanning ? 'rgba(255, 90, 82, 0.14)' : 'rgba(15, 168, 163, 0.12)',
              borderWidth: projectorMode ? 3.5 : 2.2,
              pointRadius: 0,
              tension: 0.35,
              fill: true,
            },
          ],
        },
        options: {
          animation: false,
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false },
          },
          scales: {
            x: {
              type: 'linear',
              display: false,
              min: 0,
              max: bufferSize - 1,
            },
            y: {
              display: false,
              suggestedMin: -1.6,
              suggestedMax: 1.6,
            },
          },
        },
      });

      chartRef.current = chart;
      return () => {
        chart.destroy();
        chartRef.current = null;
      };
    }, [bufferSize, projectorMode, scanning]);

    useImperativeHandle(
      ref,
      () => ({
        pushPoint(value: number) {
          const buf = dataRef.current;
          buf.shift();
          buf.push(value);
          chartRef.current?.update('none');
        },
        reset() {
          dataRef.current.fill(0);
          chartRef.current?.update('none');
        },
      }),
      [],
    );

    return (
      <div className="rounded-2xl bg-[#062E2B] border border-white/10 p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono text-[#DDEEEC]/80 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${scanning ? 'bg-[#FF5A52]' : 'bg-[#5EEAD4]'}`}
              aria-hidden="true"
            />
            <span className="truncate">
              LIVE BVP <span className="hidden sm:inline">MONITOR (CHART.JS · </span>
              <span className="sm:hidden">· </span>30 HZ
              <span className="hidden sm:inline">)</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {projectorMode && bpm !== null && (
              <span className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#5EEAD4]">
                {bpm} BPM
              </span>
            )}
            <button
              type="button"
              onClick={onToggleProjector}
              className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs font-medium text-[#DDEEEC] inline-flex items-center gap-1.5 hover:bg-white/20 cursor-pointer"
            >
              {projectorMode ? (
                <>
                  <Minimize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Normal</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Mode Proyektor</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className={projectorMode ? 'h-48 sm:h-56 w-full' : 'h-24 w-full'}>
          <canvas
            ref={canvasRef}
            aria-label="Grafik gelombang nadi BVP real-time menggunakan Chart.js"
          />
          <p className="sr-only">
            Grafik gelombang Blood Volume Pulse real-time. Denyut jantung saat ini:{' '}
            {bpm !== null ? `${bpm} BPM` : 'menunggu sinyal'}.
          </p>
        </div>
      </div>
    );
  },
);
