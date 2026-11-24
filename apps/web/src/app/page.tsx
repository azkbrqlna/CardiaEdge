'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { InteractiveHeroGraphic } from '@/components/ui/InteractiveHeroGraphic';
import { BentoFeatures } from '@/components/ui/BentoFeatures';
import { PersonaShowcase } from '@/components/ui/PersonaShowcase';
import { WELLBEING_SOURCES } from '@/data/sources';
import {
  ArrowRight,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  Lock,
  Heart,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-[#1D4A38] selection:text-white transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* =====================================================
            1. HERO SECTION (Mindly Inspired Minimalist Centerpiece)
        ===================================================== */}
        <section className="relative pt-28 sm:pt-36 md:pt-40 pb-16 sm:pb-24 px-4 sm:px-8 max-w-7xl mx-auto overflow-hidden">
          {/* Subtle Ambient Radial Lighting */}
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-stone-200/40 dark:bg-stone-800/20 blur-3xl rounded-full pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center space-y-6 sm:space-y-8 max-w-4xl mx-auto">
            {/* Top Pill Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs font-semibold shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-[#1D4A38] animate-pulse" />
              <span>Sahabat Digital Wellbeing &amp; Pemulihan Ritme Layar</span>
            </motion.div>

            {/* Main Centered Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display font-extrabold text-4xl sm:text-6xl md:text-7xl tracking-tight leading-[1.08] text-[var(--ink)]"
            >
              Kembalikan kendali atas waktu{' '}
              <span className="block sm:inline font-editorial italic font-normal text-[#1D4A38] dark:text-[#2DD4BF]">
                dan tidur lelapmu.
              </span>
            </motion.h1>

            {/* Subheadline Centered */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="text-base sm:text-lg md:text-xl text-[var(--ink-muted)] leading-relaxed max-w-2xl font-normal"
            >
              Bukan salahmu jika sulit berhenti scrolling. Media sosial memang sengaja dirancang agar kita terus penasaran. DetoxNet membantumu memetakan pola waktu layar, memulihkan stamina berpikir, dan menata istirahat tanpa rasa bersalah.
            </motion.p>

            {/* Centered Dual Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
            >
              <a
                href="/assessment"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#141716] hover:bg-black dark:bg-white dark:hover:bg-stone-200 text-white dark:text-[#141716] text-sm font-semibold shadow-md transition-all duration-200 flex items-center justify-center gap-2.5 active:scale-[0.98] cursor-pointer"
              >
                <span>Mulai Evaluasi Mandiri (1 Menit)</span>
                <ArrowRight className="w-4 h-4 opacity-80" />
              </a>

              <a
                href="/auth"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full border hairline-border bg-white/80 dark:bg-stone-900/80 hover:bg-white text-[var(--ink)] text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer shadow-xs"
              >
                <span>Masuk Akun</span>
              </a>
            </motion.div>
          </div>

          {/* Centered Living Mindly Hero Composition */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-8 sm:mt-12 w-full"
          >
            <InteractiveHeroGraphic />
          </motion.div>
        </section>

        {/* =====================================================
            2. SCIENTIFIC EVIDENCE (Tantangan Nyata di Sekitar Kita)
        ===================================================== */}
        <section id="evidence" className="py-20 sm:py-28 border-t hairline-border bg-[var(--surface)]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs font-semibold uppercase tracking-wider">
                <Heart className="w-3.5 h-3.5 text-[#C4572D]" />
                <span>Audit Ilmiah &amp; Epidemiologi</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight">
                Tantangan nyata di balik kaca ponsel kita.
              </h2>
              <p className="text-base text-[var(--ink-muted)] leading-relaxed">
                Kami merujuk pada data resmi survei telekomunikasi dan publikasi kedokteran tidur terakreditasi untuk memahami realitas waktu layar di Indonesia.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {WELLBEING_SOURCES.map((source, idx) => (
                <div
                  key={source.id}
                  className="glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-6 hover:border-[#1D4A38]/40 transition-all duration-300"
                >
                  <div className="space-y-4">
                    <span className="text-xs font-mono text-[var(--ink-muted)] block">
                      Temuan 0{idx + 1}
                    </span>
                    <div className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight">
                      {source.metric}
                    </div>
                    <p className="text-sm text-[var(--ink)] leading-relaxed">
                      {source.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t hairline-border flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span className="truncate pr-2">
                      {source.source_name} ({source.source_year})
                    </span>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1D4A38] hover:underline dark:text-[#2DD4BF] font-semibold flex items-center gap-1 shrink-0"
                    >
                      <span>Sumber</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================
            3. BENTO INTERACTIVE FEATURES (Cara DetoxNet Membantumu)
        ===================================================== */}
        <BentoFeatures />

        {/* =====================================================
            4. FOUR BEHAVIORAL ARCHETYPES SHOWCASE
        ===================================================== */}
        <PersonaShowcase />

        {/* =====================================================
            5. GRAND FINALE CTA SECTION
        ===================================================== */}
        <section className="py-24 sm:py-32 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="relative glass-card rounded-3xl p-8 sm:p-16 overflow-hidden text-center space-y-8">
            {/* Background Ambient Glow */}
            <div className="absolute inset-0 glow-ambient-hydrangea opacity-50 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs font-semibold">
                <Sparkles className="w-4 h-4 text-[#1D4A38] dark:text-[#2DD4BF]" />
                <span>Mulai Dalam 60 Detik</span>
              </div>

              <h2 className="font-display font-bold text-3xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight">
                Siap memulihkan waktu istirahatmu malam ini?
              </h2>

              <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
                Jawab 8 pertanyaan singkat tentang kebiasaan layarmu dan dapatkan rekomendasi 7 hari yang dirancang khusus untuk rutinitasmu.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="/assessment"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#1D4A38] hover:bg-[#15382B] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#111722] text-sm font-semibold shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Mulai Evaluasi Mandiri Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="/auth"
                  className="w-full sm:w-auto px-7 py-4 rounded-xl border hairline-border bg-[var(--surface)] hover:bg-[var(--mist)] text-[var(--ink)] text-sm font-semibold transition-all cursor-pointer"
                >
                  <span>Daftar / Masuk Akun</span>
                </a>
              </div>

              <div className="pt-3 flex items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
                <ShieldCheck className="w-4 h-4 text-[#2D7A5C] dark:text-[#52B788]" />
                <span>DetoxNet adalah sarana refleksi mandiri, bukan diagnosis medis klinis.</span>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <Footer />
      </main>
    </div>
  );
}
