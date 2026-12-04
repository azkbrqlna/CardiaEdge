import React from 'react';
import type { RiskLevel } from '@/lib/types';

interface StressGaugeProps {
  score: number;
  riskLevel: RiskLevel;
}

const STROKE_CLASS: Record<RiskLevel, string> = {
  Low: 'stroke-[var(--risk-low)]',
  Moderate: 'stroke-[var(--risk-moderate)]',
  High: 'stroke-[var(--risk-high)]',
  Severe: 'stroke-[var(--risk-severe)]',
};

export function StressGauge({ score, riskLevel }: StressGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center w-36 h-36">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-[var(--hairline)]/40"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-all duration-500 ${STROKE_CLASS[riskLevel]}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-bold tabular-nums">{clamped}</span>
        <span className="text-[11px] text-[var(--ink-muted)]">/ 100</span>
      </div>
    </div>
  );
}
