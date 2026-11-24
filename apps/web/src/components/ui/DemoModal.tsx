'use client';

import React from 'react';
import { DemoPreset } from '@/data/demoPresets';
import { mockAnalyze } from '@/lib/mockApi';
import { RiskBadge } from './RiskBadge';
import { X, Compass, Activity, Brain, Shield } from 'lucide-react';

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
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600 dark:bg-teal-400" />
            <div>
              <span className="font-mono text-[10px] tracking-wider uppercase text-[var(--ink-muted)] block">
                Pratinjau Inferensi Skenario Demo: {preset.name}
              </span>
              <h3 className="font-display font-bold text-base text-[var(--ink)] uppercase tracking-tight">
                Hasil Analisis Arketipe AI
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border hairline-border flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-teal-500/50 transition-all"
            aria-label="Tutup modal pratinjau"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-8 overflow-y-auto space-y-6 text-xs">
          {/* Kartu Persona Utama */}
          <div className="p-6 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-teal-600 dark:text-teal-400 font-bold flex items-center gap-1.5 font-mono">
                <Compass className="w-4 h-4" /> ARKETIPE K-MEANS TERPETAKAN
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

          {/* Skor Kesejahteraan & Bar */}
          <div className="p-6 rounded-2xl border hairline-border bg-[var(--bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono tracking-wider uppercase text-[var(--ink-muted)] block">
                Skor Kesejahteraan Digital (Random Forest)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-display font-extrabold text-4xl text-[var(--ink)] tracking-tight">
                  {result.wellbeing_score}
                </span>
                <span className="text-xs text-[var(--ink-muted)] font-mono">/ 100</span>
              </div>
            </div>
            <div className="w-full sm:w-48 space-y-1.5">
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-600 dark:bg-teal-400 rounded-full transition-all duration-700"
                  style={{ width: `${result.wellbeing_score}%` }}
                />
              </div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--ink-muted)] block text-right">
                Indeks Keseimbangan Hidup
              </span>
            </div>
          </div>

          {/* 4 Pilar Keseimbangan */}
          <div className="space-y-3">
            <span className="text-[10px] font-mono tracking-wider uppercase text-[var(--ink-muted)] block font-semibold">
              Metrik Keseimbangan 4 Pilar:
            </span>
            <div className="grid grid-cols-2 gap-3 font-mono">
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
            <span className="text-[10px] font-mono tracking-wider uppercase text-[var(--ink-muted)] block font-semibold">
              Faktor Pemicu Utama (Top Triggers):
            </span>
            <ul className="space-y-2 font-sans text-xs">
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
        <div className="px-8 py-5 border-t hairline-border bg-[var(--bg)]/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-mono text-[10px] text-[var(--ink-muted)] uppercase tracking-wider">
            Evaluasi Cepat Selesai dalam &lt; 30 Detik (Techcomfest 2027)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-teal-600 hover:bg-teal-500 text-white font-display font-bold text-xs uppercase tracking-wider transition-all"
          >
            Tutup Pratinjau
          </button>
        </div>
      </div>
    </div>
  );
}
