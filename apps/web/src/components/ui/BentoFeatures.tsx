'use client';

import React, { useState } from 'react';
import { Sparkles, Heart, Shield } from 'lucide-react';

export function BentoFeatures() {
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [activeTriggerTab, setActiveTriggerTab] = useState<'before' | 'after'>('after');

  const SAMPLE_DAYS = [
    {
      day: 1,
      title: 'Charger Berjarak 2 Meter',
      desc: 'Pindahkan colokan pengisi daya jauh dari tempat tidur agar tangan tidak refleks meraih ponsel saat mau tidur.',
      time: '15 Menit',
    },
    {
      day: 2,
      title: 'Bisukan Notif Belanja & Medsos',
      desc: 'Matikan nada dering dan getar aplikasi e-commerce dan linimasa yang tidak memerlukan respons segera.',
      time: '10 Menit',
    },
    {
      day: 3,
      title: 'Zona 30 Menit Senyap',
      desc: 'Letakkan ponsel di meja pukul 22.00 dan ganti dengan membaca buku fisik atau mendengarkan musik santai.',
      time: '30 Menit',
    },
    {
      day: 4,
      title: 'Jeda Mata 20-20-20',
      desc: 'Tiap 20 menit menatap layar laptop kuliah, alihkan pandangan ke objek sejauh 6 meter selama 20 detik.',
      time: '5 Menit',
    },
  ];

  const currentDayPlan = SAMPLE_DAYS.find((d) => d.day === selectedDay) || SAMPLE_DAYS[0];

  return (
    <section className="py-20 sm:py-28 px-4 sm:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="max-w-2xl space-y-4 mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#1D4A38] dark:text-[#2DD4BF]" />
          <span>Cara DetoxNet Membantumu</span>
        </div>
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight">
          Menyusun kebiasaan baru lewat langkah kecil yang menyenangkan.
        </h2>
        <p className="text-base text-[var(--ink-muted)] leading-relaxed">
          Bukan dengan larangan ekstrem atau membuang gawaimu, melainkan dengan memulihkan ritme alami tubuh agar kamu kembali bersemangat setiap pagi.
        </p>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Card 1: Rencana 7 Hari Interaktif */}
        <div className="md:col-span-7 glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider">
                01 / Rencana Detoks 7 Hari
              </span>
              <span className="text-xs font-semibold text-[#1D4A38] dark:text-[#2DD4BF]">
                Misi Realistis Pelajar
              </span>
            </div>
            <h3 className="font-display font-bold text-2xl text-[var(--ink)]">
              Misi harian yang mudah dijalankan di sela kuliah &amp; kerja.
            </h3>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Setiap hari kamu diberi satu aksi santai untuk melatih kembali batasan gawaimu. Coba klik hari di bawah:
            </p>
          </div>

          {/* Interactive Day Tabs */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {SAMPLE_DAYS.map((d) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDay(d.day)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    selectedDay === d.day
                      ? 'bg-[#1D4A38] text-white shadow-xs'
                      : 'border hairline-border bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  Hari ke-{d.day}
                </button>
              ))}
            </div>

            {/* Selected Day Preview Box */}
            <div className="p-5 rounded-2xl bg-[var(--bg)] border hairline-border space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-display font-bold text-base text-[var(--ink)]">
                  {currentDayPlan.title}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface)] border hairline-border text-[11px] font-mono text-[var(--ink-muted)]">
                  Durasi: {currentDayPlan.time}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                {currentDayPlan.desc}
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Zero Streak Shaming */}
        <div className="md:col-span-5 glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              02 / Tanpa Rasa Bersalah
            </span>
            <h3 className="font-display font-bold text-2xl text-[var(--ink)]">
              Terlewat satu hari? Tidak apa-apa, istirahat dulu.
            </h3>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Kami menolak sistem streak agresif yang membuat cemas. Jika ada hari yang sibuk, rencanamu tidak akan dihancurkan. Kamu bisa melanjutkan kapan pun saat siap.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 text-xs text-[var(--ink)] leading-relaxed">
            &ldquo;Kesehatan mental tidak dibangun dengan kecemasan menjaga angka streak, melainkan dengan welas asih pada diri sendiri.&rdquo;
          </div>
        </div>

        {/* Card 3: Komparasi Sebelum & Sesudah */}
        <div className="md:col-span-6 glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              03 / Transformasi Nyata
            </span>
            <h3 className="font-display font-bold text-2xl text-[var(--ink)]">
              Perubahan nyata pada energimu setiap bangun tidur.
            </h3>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Lihat perbedaan yang dirasakan tubuh saat waktu layar malam berhasil dijinakkan:
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 p-1 rounded-xl bg-[var(--bg)] border hairline-border">
              <button
                type="button"
                onClick={() => setActiveTriggerTab('before')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTriggerTab === 'before'
                    ? 'bg-[#C4572D] text-white shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                Pola Lama (Larut Malam)
              </button>
              <button
                type="button"
                onClick={() => setActiveTriggerTab('after')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTriggerTab === 'after'
                    ? 'bg-[#2D7A5C] text-white shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                Pola Baru (DetoxNet)
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg)] border hairline-border text-xs space-y-2">
              {activeTriggerTab === 'before' ? (
                <>
                  <div className="flex items-center justify-between text-[#C4572D] dark:text-[#E07A5F] font-semibold">
                    <span>Scroll jam 01.00 di kasur</span>
                    <span>Tidur tertunda 2 jam</span>
                  </div>
                  <p className="text-[var(--ink-muted)] leading-relaxed">
                    Bangun pagi dengan mata perih, kepala berat, dan refleks langsung mencari ponsel untuk melihat kabar media sosial.
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[#2D7A5C] dark:text-[#52B788] font-semibold">
                    <span>Layar padam pukul 22.30</span>
                    <span>Fase tidur dalam optimal</span>
                  </div>
                  <p className="text-[var(--ink-muted)] leading-relaxed">
                    Tubuh bangun dalam kondisi segar alami, konsentrasi belajar lebih tajam, dan tidak bergantung pada dopamin cepat di pagi hari.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: Privasi Lokal Mutlak */}
        <div className="md:col-span-6 glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1D4A38]/10 dark:bg-[#2DD4BF]/10 text-[#1D4A38] dark:text-[#2DD4BF] flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-[var(--ink-muted)] uppercase tracking-wider block">
              04 / Kedaulatan Data
            </span>
            <h3 className="font-display font-bold text-2xl text-[var(--ink)]">
              Datamu adalah milikmu, tersimpan lokal di browsermu.
            </h3>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Kami tidak memonetisasi data kebiasaan layarmu dan tidak memasang pelacak pihak ketiga. Pada Mode Tamu, seluruh data evaluasi tidak pernah meninggalkan perangkatmu.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg)] border hairline-border flex items-center justify-between text-xs">
            <span className="text-[var(--ink-muted)]">Mode Tamu Anonim</span>
            <span className="font-mono font-semibold text-[#2D7A5C] dark:text-[#52B788] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2D7A5C]" />
              100% Client-Side Storage
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
