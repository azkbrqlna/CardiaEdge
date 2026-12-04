import React from 'react';
import { AlertCircle } from 'lucide-react';

export function ProfessionalHelpCard() {
  return (
    <div className="rounded-2xl border border-[var(--risk-severe)]/30 bg-[var(--surface)] p-5 flex items-start gap-3.5">
      <AlertCircle className="w-5 h-5 text-[var(--risk-severe)] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-[var(--ink)]">
          Pola Ritme &amp; Stres Perlu Perhatian
        </h3>
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
          Hasil pemindaian menunjukkan beban otonom yang cukup tinggi atau variasi jarak detak yang
          perlu diamati. Luangkan waktu untuk beristirahat, lakukan pernapasan lambat, dan
          pertimbangkan berkonsultasi dengan tenaga kesehatan bila keluhan berlanjut.
        </p>
      </div>
    </div>
  );
}
