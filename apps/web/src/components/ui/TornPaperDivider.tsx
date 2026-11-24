'use client';

import React from 'react';
import { TORN_PATHS } from './tornPaths';

interface TornPaperDividerProps {
  variant?: 'variant1' | 'variant2' | 'variant3' | 'variant4';
  topFillColor?: string;
  darkTopFillColor?: string;
  fillColor: string;
  darkFillColor?: string;
  className?: string;
  heightClass?: string;
  flip?: boolean;
}

export function TornPaperDivider({
  variant = 'variant1',
  topFillColor,
  darkTopFillColor,
  fillColor,
  darkFillColor,
  className = '',
  heightClass = 'h-8 sm:h-10 md:h-14',
  flip = false,
}: TornPaperDividerProps) {
  const selected = TORN_PATHS[variant] || TORN_PATHS.variant1;

  // We bind custom CSS properties for dynamic light/dark colors so Tailwind v4 can style them statically
  const dynamicStyles = {
    '--paper-top': topFillColor || 'transparent',
    '--paper-top-dark': darkTopFillColor || topFillColor || 'transparent',
    '--paper-bottom': fillColor,
    '--paper-bottom-dark': darkFillColor || fillColor,
  } as React.CSSProperties;

  return (
    <div
      style={dynamicStyles}
      className={`w-full overflow-hidden leading-none select-none pointer-events-none relative z-20 ${
        flip ? 'rotate-180 -mb-1' : '-mt-1'
      } ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className={`w-full ${heightClass} block`}
      >
        <defs>
          <filter id={`paper-roughness-${variant}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        {/* 1. Solid Top Background Rect (light/dark adaptive via CSS variables) */}
        {topFillColor && (
          <rect
            x="0"
            y="0"
            width="1440"
            height="48"
            className="fill-[var(--paper-top)] dark:fill-[var(--paper-top-dark)] transition-colors duration-300"
          />
        )}

        {/* 2. Drop shadow edge under tear */}
        <path
          d={selected.edge}
          fill="none"
          stroke="rgba(0, 0, 0, 0.15)"
          strokeWidth="3.5"
          className="dark:stroke-black/60 transition-colors duration-300"
        />

        {/* 3. Highlight fiber line along the tear edge */}
        <path
          d={selected.edge}
          fill="none"
          stroke="rgba(255, 255, 255, 0.55)"
          strokeWidth="1.5"
          className="dark:stroke-white/10 transition-colors duration-300"
        />

        {/* 4. Main torn paper body that covers the bottom portion (light/dark adaptive via CSS variables) */}
        <path
          d={selected.fill}
          className="fill-[var(--paper-bottom)] dark:fill-[var(--paper-bottom-dark)] transition-colors duration-300"
          filter={`url(#paper-roughness-${variant})`}
        />
      </svg>
    </div>
  );
}
