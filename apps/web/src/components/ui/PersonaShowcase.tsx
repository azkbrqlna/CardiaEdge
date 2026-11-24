'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, CheckCircle2, ArrowRight } from 'lucide-react';

interface PersonaDetail {
  id: string;
  number: string;
  name: string;
  badge: string;
  badgeStyle: string;
  tagline: string;
  narrative: string;
  stats: { label: string; value: string }[];
  firstStep: string;
}

const PERSONAS: PersonaDetail[] = [
  {
    id: 'doomscroller',
    number: '01',
    name: 'Late-Night Doomscroller',
    badge: 'Fokus Sirkadian',
    badgeStyle: 'bg-[#C4572D]/10 text-[#C4572D] dark:text-[#E07A5F] border-[#C4572D]/20',
    tagline: 'Lampu kamar sudah padam, tapi jempol masih terus menggulir layar sampai dini hari.',
    narrative: 'Bukan karena kamu kurang disiplin. Paparan cahaya terang di tempat tidur mengelabui kelenjar pineal agar menahan melatonin. Otakmu mengira hari masih siang, sehingga rasa kantuk tertunda berjam-jam.',
    stats: [
      { label: 'Rata-rata Layar', value: '8.5 Jam' },
      { label: 'Jam Tidur', value: '4.8 Jam' },
      { label: 'Scroll Kasur', value: 'Sangat Sering' },
    ],
    firstStep: 'Letakkan charger ponsel di meja belajar (minimal 2 meter dari kasur).',
  },
  {
    id: 'notification-chaser',
    number: '02',
    name: 'Notification Chaser',
    badge: 'Atensi Terfragmentasi',
    badgeStyle: 'bg-[#B8731E]/10 text-[#B8731E] dark:text-[#E6A04E] border-[#B8731E]/20',
    tagline: 'Refleks membuka gawai setiap ada getaran atau denting, takut tertinggal obrolan.',
    narrative: 'Setiap notifikasi memicu lonjakan dopamin antisipasi. Akibatnya, fokus belajar terpecah menjadi fragmen-fragmen pendek yang membuatmu cepat merasa lelah meski belum menyelesaikan tugas.',
    stats: [
      { label: 'Rata-rata Layar', value: '6.0 Jam' },
      { label: 'Jam Tidur', value: '6.2 Jam' },
      { label: 'Notifikasi/Hari', value: '~140 Notif' },
    ],
    firstStep: 'Bisukan grup chat non-urgent dan tetapkan 3 jendela waktu untuk cek pesan.',
  },
  {
    id: 'digital-overwhelmed',
    number: '03',
    name: 'Digital Overwhelmed',
    badge: 'Beban Kognitif Tinggi',
    badgeStyle: 'bg-[#C4572D]/10 text-[#C4572D] dark:text-[#E07A5F] border-[#C4572D]/20',
    tagline: 'Kuliah online, koordinasi tugas, dan hiburan menumpuk dalam puluhan tab browser.',
    narrative: 'Batas antara waktu produktif dan waktu santai melebur jadi satu di depan layar yang sama. Pikiran terasa bising tanpa henti karena otak tidak pernah benar-benar memasuki mode tenang.',
    stats: [
      { label: 'Rata-rata Layar', value: '10.5 Jam' },
      { label: 'Jam Tidur', value: '5.2 Jam' },
      { label: 'Tingkat Stres', value: 'Tinggi' },
    ],
    firstStep: 'Terapkan aturan jeda 20-20-20 dan luangkan waktu sore untuk jalan kaki tanpa gawai.',
  },
  {
    id: 'mindful-navigator',
    number: '04',
    name: 'Mindful Navigator',
    badge: 'Pola Harmonis',
    badgeStyle: 'bg-[#2D7A5C]/10 text-[#2D7A5C] dark:text-[#52B788] border-[#2D7A5C]/20',
    tagline: 'Menjadikan teknologi sebagai alat bantu berkarya, bukan majikan yang menyita waktu.',
    narrative: 'Memiliki batasan sadar saat membuka gawai dan disiplin menjaga ritme istirahat malam. Kualitas tidur optimal membuat energi fisik dan kreativitas selalu terjaga sepanjang hari.',
    stats: [
      { label: 'Rata-rata Layar', value: '3.5 Jam' },
      { label: 'Jam Tidur', value: '7.8 Jam' },
      { label: 'Keseimbangan', value: 'Optimal' },
    ],
    firstStep: 'Pertahankan ritme hidup yang baik dan bagikan kebiasaan sehat ke teman sekitarmu.',
  },
];

export function PersonaShowcase() {
  const [activePersonaId, setActivePersonaId] = useState<string>('doomscroller');
  const current = PERSONAS.find((p) => p.id === activePersonaId) || PERSONAS[0];

  return (
    <section id="pola" className="py-20 sm:py-28 px-4 sm:px-8 max-w-7xl mx-auto border-t hairline-border">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs font-semibold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-[#1D4A38] dark:text-[#2DD4BF]" />
            <span>Katalog Arketipe Perilaku</span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight">
            Kenali pola interaksi layarmu.
          </h2>
          <p className="text-base text-[var(--ink-muted)] leading-relaxed">
            Model Machine Learning kami mengelompokkan kebiasaan menjadi 4 pola terkalibrasi, menilai kebiasaan murni dari pola data tanpa stigma atau prasangka.
          </p>
        </div>

        <a
          href="/assessment"
          className="inline-flex items-center gap-2 text-xs font-semibold px-5 py-3 rounded-xl bg-[var(--surface)] hover:bg-[var(--mist)] border hairline-border text-[var(--ink)] transition-colors shrink-0"
        >
          <span>Temukan Personamu Sendiri</span>
          <ArrowRight className="w-4 h-4 text-[#1D4A38] dark:text-[#2DD4BF]" />
        </a>
      </div>

      {/* Grid: Selector Left, Card Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Selector Buttons (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          {PERSONAS.map((item) => {
            const isSelected = item.id === activePersonaId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePersonaId(item.id)}
                className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#1D4A38] dark:border-[#2DD4BF] bg-[var(--surface)] shadow-sm ring-1 ring-[#1D4A38] dark:ring-[#2DD4BF]'
                    : 'hairline-border bg-[var(--surface)] hover:border-stone-400 dark:hover:border-stone-700 opacity-75 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[var(--ink-muted)]">
                      {item.number}
                    </span>
                    <h3 className="font-display font-bold text-base text-[var(--ink)]">
                      {item.name}
                    </h3>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${item.badgeStyle}`}>
                    {item.badge}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-1.5 line-clamp-1">
                  {item.tagline}
                </p>
              </button>
            );
          })}
        </div>

        {/* Display Card (7 Cols) */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="glass-card rounded-3xl p-7 sm:p-9 space-y-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b hairline-border">
                <div>
                  <span className="text-xs font-mono text-[var(--ink-muted)] block">
                    Arketipe {current.number}
                  </span>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight mt-1">
                    {current.name}
                  </h3>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${current.badgeStyle}`}>
                  {current.badge}
                </span>
              </div>

              {/* Tagline */}
              <blockquote className="text-sm sm:text-base text-[var(--ink)] italic border-l-2 border-[#1D4A38] dark:border-[#2DD4BF] pl-4 py-1">
                &ldquo;{current.tagline}&rdquo;
              </blockquote>

              {/* Psychological Narrative */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Mekanisme di Balik Kebiasaan Ini
                </h4>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  {current.narrative}
                </p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[var(--bg)] border hairline-border">
                {current.stats.map((s, idx) => (
                  <div key={idx}>
                    <span className="text-[10px] font-mono text-[var(--ink-muted)] uppercase block">
                      {s.label}
                    </span>
                    <span className="font-display font-bold text-sm text-[var(--ink)] mt-0.5 block truncate">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* First Step */}
              <div className="p-4 rounded-2xl bg-[#2D7A5C]/10 border border-[#2D7A5C]/20 space-y-1.5">
                <div className="flex items-center gap-2 text-[#2D7A5C] dark:text-[#52B788] font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Langkah Awal yang Paling Mudah:</span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                  {current.firstStep}
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <a
                  href="/assessment"
                  className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#1D4A38] hover:bg-[#15382B] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#111722] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Mulai Evaluasi Mandiri Sekarang</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
