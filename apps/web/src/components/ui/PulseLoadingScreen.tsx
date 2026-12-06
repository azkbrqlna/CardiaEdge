'use client';

import React from 'react';

interface PulseLoadingScreenProps {
  title?: string;
  subtitle?: string;
}

const HEARTBEAT_PATH =
  'M 0 46 L 62 46 L 74 46 L 83 37 L 91 50 L 103 10 L 115 64 L 125 38 L 136 46 L 182 46 L 193 38 L 201 50 L 213 14 L 225 60 L 235 39 L 246 46 L 300 46';

/**
 * Layar transisi frameless khas CardiaEdge dengan animasi garis detak jantung.
 * Menyesuaikan otomatis mode terang (Mint & Deep Teal) dan mode gelap (Obsidian Deep).
 */
export function PulseLoadingScreen({
  title = 'Menyiapkan Workspace',
  subtitle = 'Memverifikasi sesi akun Anda…',
}: PulseLoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="workspace-shell min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#E8F3F1] text-[#0A3D3A] dark:bg-[#0E1013] dark:text-[#F4F4F5] transition-colors duration-300"
    >
      <div className="w-full max-w-sm flex flex-col items-center text-center space-y-6 animate-[editorialReveal_450ms_cubic-bezier(0.22,1,0.36,1)_both]">
        {/* Frameless Live Heartbeat Waveform Animation */}
        <div className="w-full max-w-[300px]">
          <svg
            viewBox="0 0 300 76"
            className="w-full h-20 overflow-visible"
            aria-hidden="true"
          >
            {/* Ghost ECG baseline waveform */}
            <path
              d={HEARTBEAT_PATH}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Continuous gliding heartbeat stroke */}
            <path
              d={HEARTBEAT_PATH}
              pathLength={100}
              fill="none"
              stroke="#0FA8A3"
              className="dark:stroke-[#5EEAD4]"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="42 100"
              style={{
                animation: 'cardiaPulseTrace 1.75s linear infinite',
              }}
            />
            {/* Live pulse tracer dot riding along the heartbeat peaks */}
            <circle r="3.5" fill="#0FA8A3" className="dark:fill-[#5EEAD4]">
              <animateMotion
                dur="1.75s"
                repeatCount="indefinite"
                path={HEARTBEAT_PATH}
              />
            </circle>
          </svg>
        </div>

        {/* Title & Status Copy */}
        <div className="space-y-1.5">
          <h1 className="font-editorial font-normal text-2xl sm:text-3xl tracking-[-0.02em] text-[#0A3D3A] dark:text-[#F4F4F5]">
            {title}
          </h1>
          <p className="text-xs font-mono text-[#0A3D3A]/70 dark:text-[#A1A1AA]">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}
