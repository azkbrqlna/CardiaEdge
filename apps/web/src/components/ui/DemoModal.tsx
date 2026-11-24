'use client';

import React from 'react';
import { DemoPreset } from '@/data/demoPresets';
import { mockAnalyze } from '@/lib/mockApi';
import { RiskBadge } from './RiskBadge';
import { X, ArrowRight, Clock, Bed, Smartphone, Compass, Sparkles } from 'lucide-react';

interface DemoModalProps {
  preset: DemoPreset | null;
  onClose: () => void;
}

export function DemoModal({ preset, onClose }: DemoModalProps) {
  if (!preset) return null;

  const result = mockAnalyze(preset.data);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-[var(--surface-border)] flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-bold text-sm text-[var(--ocean)]">Hasil Analisis Preset Demo</h3>
              <p className="text-[11px] text-[var(--ink-muted)]">Profil: {preset.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Kartu Persona Utama */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-slate-800 dark:to-slate-800/60 border border-teal-200 dark:border-teal-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-teal-800 dark:text-teal-300 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5" /> Persona Digital
              </span>
              <RiskBadge level={result.risk_level} size="sm" />
            </div>
            <h4 className="text-lg font-extrabold text-[var(--ocean)]">{result.persona_name}</h4>
            <p className="text-slate-700 dark:text-slate-300 mt-1 leading-relaxed text-xs">
              {result.persona_summary}
            </p>
          </div>

          {/* Skor Wellbeing */}
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--surface-border)] flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-[var(--ink-muted)]">Digital Wellbeing Score</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-3xl font-extrabold font-mono text-[var(--ocean)]">{result.wellbeing_score}</span>
                <span className="text-xs text-[var(--ink-muted)]">/ 100</span>
              </div>
            </div>
            <div className="w-36">
              <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full transition-all duration-700"
                  style={{ width: `${result.wellbeing_score}%` }}
                />
              </div>
              <span className="text-[10px] text-[var(--ink-muted)] mt-1 block text-right">Indeks Keseimbangan</span>
            </div>
          </div>

          {/* 4 Dimensi Radar Metrics */}
          <div>
            <span className="text-xs font-bold text-[var(--ocean)] block mb-2.5">Keseimbangan 4 Pilar Utama:</span>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--surface-border)]">
                <span className="text-[10px] text-[var(--ink-muted)] block">Kesehatan Tidur</span>
                <span className="font-bold text-sm font-mono text-teal-700 dark:text-teal-300">
                  {result.radar_metrics.sleep_health}%
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--surface-border)]">
                <span className="text-[10px] text-[var(--ink-muted)] block">Kontrol Waktu Layar</span>
                <span className="font-bold text-sm font-mono text-teal-700 dark:text-teal-300">
                  {result.radar_metrics.screen_control}%
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--surface-border)]">
                <span className="text-[10px] text-[var(--ink-muted)] block">Stabilitas Fokus</span>
                <span className="font-bold text-sm font-mono text-teal-700 dark:text-teal-300">
                  {result.radar_metrics.focus_stability}%
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--surface-border)]">
                <span className="text-[10px] text-[var(--ink-muted)] block">Ketenangan Mental</span>
                <span className="font-bold text-sm font-mono text-teal-700 dark:text-teal-300">
                  {result.radar_metrics.mental_calm}%
                </span>
              </div>
            </div>
          </div>

          {/* Top Triggers */}
          <div>
            <span className="text-xs font-bold text-[var(--ocean)] block mb-1.5">Faktor Pemicu Utama (Top Triggers):</span>
            <ul className="space-y-1">
              {result.top_triggers.map((trigger, i) => (
                <li key={i} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  <span>{trigger}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="px-6 py-4 border-t border-[var(--surface-border)] bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
          <span className="text-[11px] text-[var(--ink-muted)]">Simulasi instan (&lt; 30 detik untuk demo juri)</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 transition"
          >
            Tutup Pratinjau
          </button>
        </div>
      </div>
    </div>
  );
}
