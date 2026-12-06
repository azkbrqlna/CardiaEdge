import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { NON_DIAGNOSTIC_DISCLAIMER } from '@/lib/constants';

export function DisclaimerBanner() {
  return (
    <div className="rounded-2xl border hairline-border bg-[var(--surface)] px-4 py-3 flex items-start gap-3 text-xs text-[var(--ink-muted)]">
      <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
      <p className="leading-relaxed">{NON_DIAGNOSTIC_DISCLAIMER}</p>
    </div>
  );
}
