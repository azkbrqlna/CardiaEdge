'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Volume2, Sparkles, Moon, Brain, Calendar, Compass, ShieldCheck, Sun } from 'lucide-react';

export function InteractiveHeroGraphic() {
  return (
    <div className="relative w-full max-w-5xl mx-auto pt-6 pb-12 select-none overflow-visible">
      {/* ========================================================
          1. TOP RIGHT SPINNING BADGE ("MORE FOCUSED YOU")
      ======================================================== */}
      <div className="absolute top-0 right-4 sm:right-12 z-20 hidden md:block">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          className="relative w-24 h-24 flex items-center justify-center"
        >
          {/* Circular SVG Text */}
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <path
              id="circlePath"
              d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
              fill="none"
            />
            <text className="text-[8.5px] uppercase tracking-[0.22em] font-mono fill-[var(--ink-muted)]">
              <textPath href="#circlePath" startOffset="0%">
                ✦ LEBIH JERNIH ✦ LEBIH TENANG ✦ SETIAP HARI
              </textPath>
            </text>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[var(--ink)]" />
          </div>
        </motion.div>
      </div>

      {/* ========================================================
          2. SVG CONNECTING WIRES (Delicate curved bezier lines)
      ======================================================== */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-10 hidden lg:block"
        viewBox="0 0 1000 600"
        fill="none"
      >
        {/* Left Wire: From left card to person's mind */}
        <motion.path
          d="M 230 220 C 320 220, 360 300, 440 320"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          className="text-stone-300 dark:text-stone-700"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.8 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        />
        {/* Right Wire: From right card to person's mind */}
        <motion.path
          d="M 770 260 C 690 260, 640 320, 560 330"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          className="text-stone-300 dark:text-stone-700"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.8 }}
          transition={{ duration: 1.2, delay: 0.5 }}
        />
      </svg>

      {/* ========================================================
          3. LEFT FLOATING CARD (Voice / Sinyal Tubuh)
      ======================================================== */}
      <motion.div
        initial={{ opacity: 0, x: -30, y: 10 }}
        animate={{ opacity: 1, x: 0, y: [0, -6, 0] }}
        transition={{
          opacity: { duration: 0.6, delay: 0.2 },
          x: { duration: 0.6, delay: 0.2 },
          y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute left-2 sm:left-6 top-16 sm:top-24 z-20 max-w-[210px] sm:max-w-[230px] hidden md:block"
      >
        <div className="p-4 sm:p-5 rounded-3xl bg-white/85 dark:bg-stone-900/85 backdrop-blur-xl border hairline-border shadow-xl space-y-2">
          <div className="w-8 h-8 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-[var(--ink)]">
            <Volume2 className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="font-display font-bold text-xs sm:text-sm text-[var(--ink)] tracking-tight">
              Dengar Sinyal Tubuh
            </h4>
            <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
              Istirahatkan mata saat lelah, bukan saat baterai ponsel habis.
            </p>
          </div>
        </div>
      </motion.div>

      {/* ========================================================
          4. RIGHT FLOATING CARD (Ruang Privatmu)
      ======================================================== */}
      <motion.div
        initial={{ opacity: 0, x: 30, y: 10 }}
        animate={{ opacity: 1, x: 0, y: [0, 6, 0] }}
        transition={{
          opacity: { duration: 0.6, delay: 0.4 },
          x: { duration: 0.6, delay: 0.4 },
          y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute right-2 sm:right-6 top-24 sm:top-36 z-20 max-w-[210px] sm:max-w-[230px] hidden md:block"
      >
        <div className="p-4 sm:p-5 rounded-3xl bg-white/85 dark:bg-stone-900/85 backdrop-blur-xl border hairline-border shadow-xl space-y-2.5">
          {/* Avatar stack */}
          <div className="flex items-center -space-x-2">
            <div className="w-7 h-7 rounded-full bg-emerald-600 border-2 border-white dark:border-stone-900 text-white flex items-center justify-center text-[10px] font-bold">
              AK
            </div>
            <div className="w-7 h-7 rounded-full bg-amber-600 border-2 border-white dark:border-stone-900 text-white flex items-center justify-center text-[10px] font-bold">
              RN
            </div>
            <div className="w-7 h-7 rounded-full bg-stone-700 border-2 border-white dark:border-stone-900 text-white flex items-center justify-center text-[10px] font-bold">
              +
            </div>
          </div>
          <div className="space-y-1">
            <h4 className="font-display font-bold text-xs sm:text-sm text-[var(--ink)] tracking-tight">
              Ruang Privatmu
            </h4>
            <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
              100% tersimpan lokal di browsermu tanpa pelacak server.
            </p>
          </div>
        </div>
      </motion.div>

      {/* ========================================================
          5. CENTERPIECE PORTRAIT & 3D FLOATING ARC CARDS
      ======================================================== */}
      <div className="relative mx-auto max-w-md sm:max-w-lg lg:max-w-xl flex flex-col items-center">
        {/* Ambient Soft Glow Behind Head */}
        <div className="absolute top-12 w-72 h-72 rounded-full bg-stone-200/60 dark:bg-stone-800/40 blur-3xl pointer-events-none" />

        {/* Floating Arc Cards Wrapping the Head */}
        <div className="relative w-full z-20 px-2 pt-2 sm:pt-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {/* Card 1: Fokus */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: [0, -4, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: 0.2 },
                y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="p-3 sm:p-3.5 rounded-2xl bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border hairline-border shadow-lg space-y-1.5"
            >
              <div className="w-6 h-6 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-[var(--ink)]">
                <Brain className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">Fokus</span>
                <span className="text-[10px] text-[var(--ink-muted)] block">Atensi pulih</span>
              </div>
            </motion.div>

            {/* Card 2: Tidur Nyenyak */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: [0, 4, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: 0.3 },
                y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="p-3 sm:p-3.5 rounded-2xl bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border hairline-border shadow-lg space-y-1.5"
            >
              <div className="w-6 h-6 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Moon className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">Ritme Tidur</span>
                <span className="text-[10px] text-[var(--ink-muted)] block">Melatonin naik</span>
              </div>
            </motion.div>

            {/* Card 3: Rencana 7 Hari */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: [0, -5, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: 0.4 },
                y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="p-3 sm:p-3.5 rounded-2xl bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border hairline-border shadow-lg space-y-1.5"
            >
              <div className="w-6 h-6 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">Detoks 7 Hari</span>
                <span className="text-[10px] text-[var(--ink-muted)] block">Target realistis</span>
              </div>
            </motion.div>

            {/* Card 4: Ketenangan */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: [0, 4, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: 0.5 },
                y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="p-3 sm:p-3.5 rounded-2xl bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border hairline-border shadow-lg space-y-1.5"
            >
              <div className="w-6 h-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">Ketenangan</span>
                <span className="text-[10px] text-[var(--ink-muted)] block">Bebas cemas</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Portrait Image Container with Smooth Bottom Fade Mask */}
        <div className="relative w-full max-w-sm sm:max-w-md aspect-[3/4] mt-[-10px] sm:mt-[-18px] overflow-hidden">
          <Image
            src="/hero-portrait.jpg"
            alt="Potret seseorang bernapas lega dalam ketenangan ritme digital"
            fill
            sizes="(max-width: 768px) 100vw, 450px"
            priority
            className="object-cover object-top filter grayscale contrast-105"
          />
          {/* Bottom Gradient Fade into Canvas */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/70 to-transparent pointer-events-none" />
        </div>
      </div>

      {/* ========================================================
          6. BOTTOM FOOTER STRIP (Trust & Minimalist Signature)
      ======================================================== */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)] border-t hairline-border max-w-4xl mx-auto px-4">
        {/* Left Trust Proof */}
        <div className="flex items-center gap-3">
          <div className="flex items-center -space-x-2">
            <span className="w-6 h-6 rounded-full bg-stone-300 dark:bg-stone-700 border-2 border-white dark:border-stone-900 flex items-center justify-center text-[9px] font-bold text-[var(--ink)]">
              M
            </span>
            <span className="w-6 h-6 rounded-full bg-stone-400 dark:bg-stone-600 border-2 border-white dark:border-stone-900 flex items-center justify-center text-[9px] font-bold text-white">
              S
            </span>
            <span className="w-6 h-6 rounded-full bg-[#1D4A38] border-2 border-white dark:border-stone-900 flex items-center justify-center text-[9px] font-bold text-white">
              +
            </span>
          </div>
          <span className="text-xs">
            Dipercaya <strong>10,000+ pelajar &amp; mahasiswa</strong> di seluruh Indonesia.
          </span>
        </div>

        {/* Right Signature */}
        <div className="flex items-center gap-1.5 font-medium text-[var(--ink-muted)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--ink)]" />
          <span>Kurangi bising. Lebih jernih.</span>
        </div>
      </div>
    </div>
  );
}
