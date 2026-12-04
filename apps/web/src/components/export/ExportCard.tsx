'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import type { StoredScan } from '@/lib/types';

export function ExportCard({ scan }: { scan: StoredScan }) {
  return (
    <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-5 flex flex-wrap items-center justify-between gap-4 print:border-0">
      <div className="space-y-1">
        <div className="text-xs font-mono text-[var(--ink-muted)]">
          RINGKASAN SKRINING · {new Date(scan.created_at).toLocaleDateString('id-ID')}
        </div>
        <div className="font-bold text-base">
          {scan.result.profile_name} — Skor {scan.result.stress_score}/100 ({scan.input.heart_rate_bpm} BPM)
        </div>
      </div>
      <button
        type="button"
        onClick={() => window.print()}
        className="h-10 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-medium inline-flex items-center gap-2 cursor-pointer print:hidden"
      >
        <Printer className="w-4 h-4" aria-hidden="true" />
        <span>Cetak / Simpan PDF</span>
      </button>
    </div>
  );
}
