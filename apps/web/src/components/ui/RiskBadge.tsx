import React from 'react';
import { CheckCircle2, HeartHandshake, Info, AlertTriangle } from 'lucide-react';
import type { RiskLevel } from '@/lib/types';

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
  size?: 'sm' | 'md';
}

const BADGE_META: Record<
  RiskLevel,
  { label: string; token: string; darkClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  Low: {
    label: 'Rileks (Parasimpatetik)',
    token: 'var(--risk-low)',
    darkClass: 'dark:bg-emerald-500/15 dark:border-emerald-400/50 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  Moderate: {
    label: 'Beban Adaptif',
    token: 'var(--risk-moderate)',
    darkClass: 'dark:bg-amber-400/15 dark:border-amber-400/50 dark:text-amber-300',
    Icon: Info,
  },
  High: {
    label: 'Waspada (Simpatetik)',
    token: 'var(--risk-high)',
    darkClass: 'dark:bg-orange-400/15 dark:border-orange-400/50 dark:text-orange-300',
    Icon: AlertTriangle,
  },
  Severe: {
    label: 'Perlu Perhatian',
    token: 'var(--risk-severe)',
    darkClass: 'dark:bg-red-400/15 dark:border-red-400/50 dark:text-red-300',
    Icon: HeartHandshake,
  },
};

export function RiskBadge({ level, className = '', size = 'md' }: RiskBadgeProps) {
  const meta = BADGE_META[level];
  const Icon = meta.Icon;
  const sizeClass = size === 'sm' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-3 py-1.5 text-xs gap-2';
  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <span
      style={{ backgroundColor: meta.token }}
      className={`inline-flex items-center font-semibold rounded-full text-white border border-transparent dark:bg-transparent ${meta.darkClass} ${sizeClass} ${className}`}
    >
      <Icon className={`${iconClass} shrink-0`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
