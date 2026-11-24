'use client';

import React, { useEffect } from 'react';
import { DemoPreset } from '@/data/demoPresets';
import { mockAnalyze } from '@/lib/mockApi';
import { RiskBadge } from './RiskBadge';
import { X, ArrowUpRight } from 'lucide-react';

interface DemoModalProps {
  preset: DemoPreset | null;
  onClose: () => void;
}

export function DemoModal({ preset, onClose }: DemoModalProps) {
  // Lock body scroll and listen for Escape key
  useEffect(() => {
    if (!preset) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [preset, onClose]);

  if (!preset) return null;

  const result = mockAnalyze(preset.data);

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="w-full max-w-2xl rounded-3xl border hairline-border bg-[var(--surface)] text-[var(--ink)] shadow-2xl p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto overscroll-contain transition-colors"
      >
        {/* Header: Exact Landing Page Dossier Style */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b hairline-border">
          <div>
            <span className="font-editorial italic lowercase text-[#184635] dark:text-teal-400 text-sm block">
              contoh kasus: {preset.name}
            </span>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-[var(--ink)] mt-1">
              {result.persona_name}
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-1 font-medium">
              Aplikasi Utama: {preset.data.primary_platform} &bull; Waktu Layar: {preset.data.daily_screen_time_hours} Jam / hari
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <RiskBadge level={result.risk_level} size="sm" />
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border hairline-border flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg)] transition-all active:scale-95"
              aria-label="Tutup pratinjau"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Narrative Description */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider font-semibold">
            Pola Perilaku &amp; Dampak yang Dirasakan
          </h4>
          <p className="text-sm text-[var(--ink)] leading-relaxed">
            {result.persona_summary}
          </p>
        </div>

        {/* Metric Breakdown Grid: Exact Landing Page Style */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl border hairline-border bg-[var(--bg)]">
          <div>
            <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              Skor Keseimbangan
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="font-display font-extrabold text-xl text-[var(--ink)]">
                {result.wellbeing_score}
              </span>
              <span className="text-[11px] text-[var(--ink-muted)] font-mono font-normal">/ 100</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              Kesehatan Tidur
            </span>
            <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
              {result.radar_metrics.sleep_health}%
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              Kontrol Layar
            </span>
            <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
              {result.radar_metrics.screen_control}%
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              Fokus &amp; Konsentrasi
            </span>
            <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
              {result.radar_metrics.focus_stability}%
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              Ketenangan Pikiran
            </span>
            <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block">
              {result.radar_metrics.mental_calm}%
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              Pemicu Utama
            </span>
            <span className="font-display font-bold text-xs text-[var(--ink)] mt-1 block truncate" title={result.top_triggers[0]}>
              {result.top_triggers[0] || 'Aktivitas layar malam'}
            </span>
          </div>
        </div>

        {/* Suggested Recovery Pathway: Exact Landing Page Style */}
        <div className="p-4 rounded-2xl border border-[#BAA789] bg-[#E5D7C0] dark:bg-[#161B22] space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#184635] dark:text-teal-400">
            Langkah Pemulihan yang Disarankan
          </div>
          <p className="text-xs text-[var(--ink)] leading-relaxed">
            {preset.subtitle} &mdash; mulailah dengan menetapkan batas waktu layar santai dan jauhkan ponsel dari kasur 30 menit sebelum tidur untuk memulihkan ritme istirahat.
          </p>
        </div>

        {/* Footer Action: Exact Landing Page Style */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t hairline-border">
          <span className="text-xs text-[var(--ink-muted)]">
            Ingin mengecek kebiasaan layarmu sendiri?
          </span>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-full border hairline-border hover:bg-[var(--bg)] font-display font-bold text-xs uppercase tracking-wider transition-all"
            >
              Tutup
            </button>
            <a
              href="/assessment"
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-[#184635] hover:text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 active:scale-95 shadow-sm"
            >
              <span>Mulai Asesmen</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
