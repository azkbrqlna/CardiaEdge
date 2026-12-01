'use client';

import React from 'react';
import { Printer, ShieldAlert, Award } from 'lucide-react';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { NON_DIAGNOSTIC_DISCLAIMER } from '@/lib/constants';
import type { StoredScan } from '@/lib/types';

interface ExportCardProps {
  scan: StoredScan;
}

export function ExportCard({ scan }: ExportCardProps) {
  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-6 print:border-none print:shadow-none print:bg-white print:text-black">
      <div className="flex items-center justify-between gap-3 flex-wrap print:hidden">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
            Export Kartu Skrining Otonom
          </span>
          <h3 className="font-display font-bold text-lg">Ringkasan Resmi Kardiovaskular</h3>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="min-h-[40px] px-4 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2 shadow-sm hover:opacity-95"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Kartu (PDF / Print)</span>
        </button>
      </div>

      {/* Printable Card Area */}
      <div className="rounded-xl border hairline-border bg-[var(--bg)]/40 p-6 space-y-6 print:border-2 print:border-black print:bg-white print:p-8">
        <div className="flex items-center justify-between border-b hairline-border pb-4 print:border-black">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--primary)] print:text-black" />
            <span className="font-display font-black text-lg tracking-wider">CARDIAEDGE REPORT</span>
          </div>
          <span className="text-xs font-mono text-[var(--ink-muted)] print:text-gray-600">
            {new Date(scan.created_at).toLocaleString('id-ID')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono uppercase text-[var(--ink-muted)] print:text-gray-600">Profil Otonom</span>
            <p className="font-display font-extrabold text-xl text-[var(--primary)] print:text-black">
              {scan.result.profile_name}
            </p>
          </div>
          <div className="flex sm:justify-end items-center">
            <RiskBadge level={scan.result.risk_level} size="md" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t hairline-border print:border-gray-300">
          <div>
            <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)] print:text-gray-600">Stress Score</span>
            <p className="font-display font-bold text-2xl tabular-nums">
              {Math.round(scan.result.stress_score)}
              <span className="text-xs font-normal text-[var(--ink-muted)]">/100</span>
            </p>
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)] print:text-gray-600">Heart Rate</span>
            <p className="font-display font-bold text-2xl tabular-nums">
              {Math.round(scan.input.heart_rate_bpm)}
              <span className="text-xs font-normal text-[var(--ink-muted)]"> BPM</span>
            </p>
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)] print:text-gray-600">RMSSD (Vagal)</span>
            <p className="font-display font-bold text-2xl tabular-nums text-[var(--primary)] print:text-black">
              {scan.input.rmssd_ms.toFixed(1)}
              <span className="text-xs font-normal text-[var(--ink-muted)]"> ms</span>
            </p>
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)] print:text-gray-600">Sympathetic</span>
            <p className="font-display font-bold text-2xl tabular-nums text-[var(--accent)] print:text-black">
              {scan.result.sympathetic_pct}%
            </p>
          </div>
        </div>

        <div className="text-[11px] text-[var(--ink-muted)] print:text-gray-600 border-t hairline-border print:border-gray-300 pt-4 leading-relaxed">
          {NON_DIAGNOSTIC_DISCLAIMER}
        </div>
      </div>
    </div>
  );
}
