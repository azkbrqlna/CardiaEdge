import React from 'react';
import { RiskLevel } from '@/lib/types';
import { CheckCircle2, Info, AlertTriangle, AlertOctagon } from 'lucide-react';

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskBadge({ level, className = '', size = 'md' }: RiskBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  switch (level) {
    case 'Low':
      return (
        <span
          className={`inline-flex items-center font-semibold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 ${sizeClasses[size]} ${className}`}
        >
          <CheckCircle2 className={`${iconSizes[size]} text-emerald-600 dark:text-emerald-400`} />
          <span>Risiko Rendah</span>
        </span>
      );
    case 'Moderate':
      return (
        <span
          className={`inline-flex items-center font-semibold rounded-md bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 ${sizeClasses[size]} ${className}`}
        >
          <Info className={`${iconSizes[size]} text-amber-600 dark:text-amber-400`} />
          <span>Risiko Sedang</span>
        </span>
      );
    case 'High':
      return (
        <span
          className={`inline-flex items-center font-semibold rounded-md bg-orange-50 text-orange-800 border border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800 ${sizeClasses[size]} ${className}`}
        >
          <AlertTriangle className={`${iconSizes[size]} text-orange-600 dark:text-orange-400`} />
          <span>Risiko Tinggi</span>
        </span>
      );
    case 'Severe':
      return (
        <span
          className={`inline-flex items-center font-semibold rounded-md bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800 ${sizeClasses[size]} ${className}`}
        >
          <AlertOctagon className={`${iconSizes[size]} text-rose-600 dark:text-rose-400`} />
          <span>Perlu Perhatian</span>
        </span>
      );
  }
}
