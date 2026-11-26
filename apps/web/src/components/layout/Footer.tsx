import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PHOTO_CREDITS } from '@/data/photoCredits';

export function Footer() {
  return (
    <footer className="border-t hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-4">
        <div className="p-4 rounded-2xl bg-[var(--mist)] text-[var(--ink)] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Zero-Video-Upload &amp; Non-Diagnosis Medis:</strong> Video wajah diproses 100% secara lokal di
            perangkat Anda dan tidak pernah dikirim ke server. CardiaEdge adalah alat skrining kebugaran &amp; kesadaran
            stres otonom, bukan diagnosis medis atau pengganti EKG klinis.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 CardiaEdge (PulseCam Engine) — Techcomfest 2027 · SDG 3</span>
          <span>Contactless rPPG &amp; Autonomic Stress Screening</span>
        </div>
        {PHOTO_CREDITS.length > 0 && (
          <p className="text-[11px] leading-relaxed">
            Atribusi visual: {PHOTO_CREDITS.map((credit) => `${credit.source} (${credit.photographer})`).join(' · ')}
          </p>
        )}
      </div>
    </footer>
  );
}
