'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'info';

interface ToastProps {
  tone?: ToastTone;
  message: string;
  onClose?: () => void;
}

const TONE_ICON = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const TONE_BORDER = {
  success: 'border-[var(--primary)]/40',
  error: 'border-[var(--risk-severe)]/40',
  info: 'hairline-border',
};

export function Toast({ tone = 'info', message, onClose }: ToastProps) {
  const Icon = TONE_ICON[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-2xl border bg-[var(--surface)] text-[var(--ink)] px-4 py-3 shadow-md flex items-center gap-3 text-xs ${TONE_BORDER[tone]}`}
    >
      <Icon className="w-4 h-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
      <span className="flex-1 leading-relaxed font-medium">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="p-1 rounded-full hover:bg-[var(--mist)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
