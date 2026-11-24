'use client';

import React from 'react';
import { DemoPreset } from '@/data/demoPresets';
import { mockAnalyze } from '@/lib/mockApi';
import { RiskBadge } from './RiskBadge';
import { X, ArrowUpRight, Compass, Radio } from 'lucide-react';

interface DemoModalProps {
  preset: DemoPreset | null;
  onClose: () => void;
}

export function DemoModal({ preset, onClose }: DemoModalProps) {
  if (!preset) return null;

  const result = mockAnalyze(preset.data);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[var(--surface)] border hairline-border rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-8 py-5 border-b hairline-border flex items-center justify-between bg-[var(--bg)]/50">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-ping" />
            <div>
              <span className="font-mono text-[10px] tracking-widest uppercase text-[var(--ink-muted)] block">
                DOSSIER TELEMETRI // PRESET {preset.name.toUpperCase()}
              </span>
              <h3 className="font-display font-bold text-base text-[var(--ink)] uppercase tracking-tight">
                Hasil Analisis Persona AI
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border hairline-border flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-teal-500/50 transition-all"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-8 overflow-y-auto space-y-6 text-xs font-mono">
          {/* Kartu Persona Utama */}
          <div className="p-6 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-teal-600 dark:text-teal-400 font-bold flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> KLUSTER TERPETAKAN
              </span>
              <RiskBadge level={result.risk_level} size="sm" />
            </div>
            <h4 className="font-display font-extrabold text-2xl uppercase tracking-tight text-[var(--ink)]">
              {result.persona_name}
            </h4>
            <p className="text-[var(--ink-muted)] leading-relaxed font-sans text-xs">
              {result.persona_summary}
            </p>
          </div>

          {/* Skor Wellbeing & Bar */}
          <div className="p-6 rounded-2xl border hairline-border bg-[var(--bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] tracking-widest uppercase text-[var(--ink-muted)] block">
                DIGITAL WELLBEING SCORE
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-display font-extrabold text-4xl text-[var(--ink)] tracking-tight">
                  {result.wellbeing_score}
                </span>
                <span className="text-xs text-[var(--ink-muted)]">/ 100</span>
              </div>
            </div>
            <div className="w-full sm:w-48 space-y-1.5">
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-500 rounded-full transition-all duration-700"
                  style={{ width: `${result.wellbeing_score}%` }}
                />
              </div>
              <span className="text-[9px] uppercase tracking-wider text-[var(--ink-muted)] block text-right">
                INDEKS KESEIMBANGAN
              </span>
            </div>
          </div>

          {/* 4 Pilar Radar Telemetri */}
          <div className="space-y-3">
            <span className="text-[10px] tracking-widest uppercase text-[var(--ink-muted)] block">
              METRIK KESEIMBANGAN 4 PILAR:
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[10px] text-[var(--ink-muted)]">KESEHATAN TIDUR</span>
                <span className="font-bold text-sm text-teal-600 dark:text-teal-400">
                  {result.radar_metrics.sleep_health}%
                </span>
              </div>
              <div className="p-3.5 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[10px] text-[var(--ink-muted)]">KONTROL LAYAR</span>
                <span className="font-bold text-sm text-teal-600 dark:text-teal-400">
                  {result.radar_metrics.screen_control}%
                </span>
              </div>
              <div className="p-3.5 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[10px] text-[var(--ink-muted)]">STABILITAS FOKUS</span>
                <span className="font-bold text-sm text-teal-600 dark:text-teal-400">
                  {result.radar_metrics.focus_stability}%
                </span>
              </div>
              <div className="p-3.5 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[10px] text-[var(--ink-muted)]">KETENANGAN MENTAL</span>
                <span className="font-bold text-sm text-teal-600 dark:text-teal-400">
                  {result.radar_metrics.mental_calm}%
                </span>
              </div>
            </div>
          </div>

          {/* Top Triggers */}
          <div className="space-y-2 pt-2">
            <span className="text-[10px] tracking-widest uppercase text-[var(--ink-muted)] block">
              FAKTOR PEMICU UTAMA (TOP TRIGGERS):
            </span>
            <ul className="space-y-1.5 font-sans text-xs">
              {result.top_triggers.map((trigger, i) => (
                <li key={i} className="flex items-center gap-2.5 text-[var(--ink)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  <span>{trigger}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="px-8 py-5 border-t hairline-border bg-[var(--bg)]/50 flex items-center justify-between">
          <span className="font-mono text-[10px] text-[var(--ink-muted)] uppercase tracking-wider">
            EVALUASI DEMO &lt; 30 DETIK (TECHCOMFEST 2027)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-display font-extrabold text-xs uppercase tracking-wider transition-all"
          >
            Tutup Pratinjau
          </button>
        </div>
      </div>
    </div>
  );
}
