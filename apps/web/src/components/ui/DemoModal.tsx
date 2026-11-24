'use client';

import React from 'react';
import { DemoPreset } from '@/data/demoPresets';
import { mockAnalyze } from '@/lib/mockApi';
import { RiskBadge } from './RiskBadge';
import { X, Compass, ArrowRight } from 'lucide-react';

interface DemoModalProps {
  preset: DemoPreset | null;
  onClose: () => void;
}

export function DemoModal({ preset, onClose }: DemoModalProps) {
  if (!preset) return null;

  const result = mockAnalyze(preset.data);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[var(--surface)] border hairline-border rounded-3xl max-w-xl w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-6 sm:px-8 py-5 border-b hairline-border flex items-center justify-between bg-[var(--bg)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#1D4A38] text-white flex items-center justify-center">
              <Compass className="w-4 h-4 text-sky-100" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-[var(--ink-muted)] block">
                Contoh Profil: {preset.name}
              </span>
              <h3 className="font-display font-bold text-base text-[var(--ink)] tracking-tight">
                Hasil Analisis Singkat
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl border hairline-border flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
            aria-label="Tutup modal pratinjau"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-5 text-xs">
          {/* Kartu Persona Utama */}
          <div className="p-5 rounded-2xl border hairline-border bg-[var(--bg)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--ink-muted)] font-medium">Pola Terdeteksi</span>
              <RiskBadge level={result.risk_level} size="sm" />
            </div>
            <h4 className="font-display font-extrabold text-xl text-[var(--ink)] tracking-tight">
              {result.persona_name}
            </h4>
            <p className="text-[var(--ink-muted)] leading-relaxed text-xs">
              {result.persona_summary}
            </p>
          </div>

          {/* Skor Kesejahteraan */}
          <div className="p-5 rounded-2xl border hairline-border bg-[var(--bg)] flex items-center justify-between gap-4">
            <div>
              <span className="text-xs text-[var(--ink-muted)] block">
                Skor Keseimbangan Layar
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-display font-extrabold text-3xl text-[var(--ink)] tracking-tight">
                  {result.wellbeing_score}
                </span>
                <span className="text-xs text-[var(--ink-muted)] font-mono">/ 100</span>
              </div>
            </div>
            <div className="w-40 space-y-1.5 text-right">
              <div className="h-2 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D4A38] dark:bg-[#2DD4BF] rounded-full transition-all duration-500"
                  style={{ width: `${result.wellbeing_score}%` }}
                />
              </div>
              <span className="text-[10px] text-[var(--ink-muted)]">
                Kondisi {result.wellbeing_score >= 60 ? 'Cukup Baik' : 'Perlu Penyesuaian'}
              </span>
            </div>
          </div>

          {/* 4 Pilar Keseimbangan */}
          <div className="space-y-2.5">
            <span className="text-xs font-semibold text-[var(--ink)] block">
              Keseimbangan di 4 Aspek:
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--ink-muted)]">Kualitas Tidur</span>
                <span className="font-mono font-bold text-xs text-[#1D4A38] dark:text-[#2DD4BF]">
                  {result.radar_metrics.sleep_health}%
                </span>
              </div>
              <div className="p-3 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--ink-muted)]">Kontrol Waktu Layar</span>
                <span className="font-mono font-bold text-xs text-[#1D4A38] dark:text-[#2DD4BF]">
                  {result.radar_metrics.screen_control}%
                </span>
              </div>
              <div className="p-3 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--ink-muted)]">Kestabilan Fokus</span>
                <span className="font-mono font-bold text-xs text-[#1D4A38] dark:text-[#2DD4BF]">
                  {result.radar_metrics.focus_stability}%
                </span>
              </div>
              <div className="p-3 rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--ink-muted)]">Ketenangan Pikiran</span>
                <span className="font-mono font-bold text-xs text-[#1D4A38] dark:text-[#2DD4BF]">
                  {result.radar_metrics.mental_calm}%
                </span>
              </div>
            </div>
          </div>

          {/* Faktor Pemicu */}
          <div className="space-y-2 pt-1">
            <span className="text-xs font-semibold text-[var(--ink)] block">
              Pemicu yang Perlu Diperhatikan:
            </span>
            <ul className="space-y-1.5">
              {result.top_triggers.map((trigger, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  <span>{trigger}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="px-6 sm:px-8 py-4 border-t hairline-border bg-[var(--bg)] flex items-center justify-between gap-4">
          <a
            href="/assessment"
            className="text-xs font-semibold text-[#1D4A38] dark:text-[#2DD4BF] hover:underline flex items-center gap-1"
          >
            <span>Coba untuk datamu sendiri</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#1D4A38] hover:bg-[#15382B] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
