import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { RiskBadge } from '@/components/ui/RiskBadge';
import type { RiskLevel } from '@/lib/types';

const PIPELINE_STAGES = [
  {
    index: '01',
    tag: 'MediaPipe FaceMesh · Edge Browser',
    title: 'Kunci ROI Wajah Secara Lokal',
    detail:
      'Kamera membaca 468 titik wajah (~30 fps) dan mengisolasi area dahi serta kedua pipi yang kaya pembuluh darah kapiler. Tersedia pula 3 preset Simulasi Sinyal Demo untuk perangkat tanpa webcam.',
  },
  {
    index: '02',
    tag: 'POS DSP · Bandpass 0.7–3.5 Hz',
    title: 'Ekstrak Gelombang Nadi & Metrik HRV',
    detail:
      'Algoritma Plane-Orthogonal-to-Skin (POS) memisahkan denyut darah kapiler dari gerakan kepala, lalu menghitung BPM, RMSSD, SDNN, pNN50, rasio LF/HF, dan Signal Quality Index (SQI).',
  },
  {
    index: '03',
    tag: 'K-Means + Random Forest + Recovery Coach',
    title: 'Petakan Stres Otonom & Jalankan Pemulihan',
    detail:
      'Hanya angka metrik yang dikirim ke mesin ML untuk menentukan Autonomic Stress Score (0–100) serta profil otonom, lalu diterjemahkan menjadi panduan napas 3–5 menit dan rencana 7 hari.',
  },
] as const;

const CAPABILITIES = [
  {
    href: '/dashboard',
    name: 'Dashboard Biometrik & What-If Simulator',
    meta: 'Stress Gauge · Radar 4 Dimensi · Tren 14 Hari',
    summary:
      'Visualisasikan keseimbangan Simpatetik vs Parasimpatetik dan uji simulasi dampak tidur atau pengurangan kafein terhadap skor stresmu secara langsung.',
  },
  {
    href: '/recovery',
    name: 'AI Recovery Coach & Check-In Harian',
    meta: 'Protokol 7 Hari · Streak Suportif',
    summary:
      'Dapatkan aksi penenang seketika dan rencana regulasi saraf otonom 7 hari (dengan fallback protokol standar bila AI sibuk) beserta log harian.',
  },
  {
    href: '/breathe',
    name: 'Studio Napas & Biofeedback Live',
    meta: 'Cyclic Sighing · Box 4-4-4-4 · 4-7-8',
    summary:
      'Panduan ritme pernapasan berbasis bukti ilmiah lengkap dengan opsi pantau denyut nadi live selama sesi berlangsung.',
  },
  {
    href: '/settings',
    name: 'Kontrol Privasi & Mode Tamu Fleksibel',
    meta: 'Zero-Video-Upload · Hapus Data Penuh',
    summary:
      'Gunakan langsung sebagai Tamu di penyimpanan lokal browser atau masuk untuk sinkronisasi riwayat lintas perangkat.',
  },
] as const;

const AUTONOMIC_PROFILES: {
  name: string;
  level: RiskLevel;
  signature: string;
  summary: string;
}[] = [
  {
    name: 'Rest-and-Digest Balanced',
    level: 'Low',
    signature: 'RMSSD tinggi · LF/HF seimbang',
    summary: 'Tonus parasimpatetik dominan dengan variabilitas detak jantung sehat; tubuh berada dalam kondisi pulih.',
  },
  {
    name: 'Stimulated & Tense',
    level: 'Moderate',
    signature: 'BPM terjaga · Stimulasi kerja/kafein',
    summary: 'Aktivitas kognitif atau kafein mempertahankan kesiagaan saraf; jeda pernapasan singkat membantu relaksasi.',
  },
  {
    name: 'Exhausted & Depleted',
    level: 'High',
    signature: 'SDNN tertekan · Durasi tidur singkat',
    summary: 'Kurang tidur menekan cadangan pemulihan otonom sehingga kemampuan adaptasi detak jantung menurun.',
  },
  {
    name: 'Fight-or-Flight Overload',
    level: 'Severe',
    signature: 'LF/HF melonjak · RMSSD rendah',
    summary: 'Saraf simpatetik mendominasi akibat beban stres akut; dianjurkan regulasi napas dan istirahat terarah.',
  },
];

export function ProductOverviewSections() {
  return (
    <div className="bg-[var(--bg)] text-[var(--ink)]">
      {/* 1. Asymmetric Thesis Split (Masalah & Solusi tanpa kotak kartu) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--primary)]">
              Mengapa CardiaEdge
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-[1.12]">
              Kesadaran stres otonom tidak seharusnya bergantung pada perangkat mahal.
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-6 text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
            <p>
              Untuk membaca variabilitas detak jantung (<strong>HRV</strong>) dan mendeteksi apakah tubuh terus
              terjebak dalam mode <em>Fight-or-Flight</em>, masyarakat biasanya harus membeli smartwatch atau fitness
              band jutaan rupiah.
            </p>
            <p>
              CardiaEdge memangkas hambatan perangkat keras itu. Kamera laptop atau ponsel biasa sudah cukup untuk
              membaca perubahan mikroskopis rona kapiler wajah secara lokal di browser—mengubah perangkat harianmu
              menjadi alat skrining kebugaran otonom yang privat dan mudah diakses.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Sequential Pipeline: Camera to Recovery */}
      <section className="border-t hairline-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-20 sm:py-24">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--primary)]">
              Arsitektur Pemrosesan
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight">
              Dari Kamera ke Pemulihan dalam Tiga Tahap
            </h2>
          </div>

          <div className="divide-y divide-[var(--hairline)] border-y hairline-border">
            {PIPELINE_STAGES.map((stage) => (
              <div
                key={stage.index}
                className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-baseline"
              >
                <div className="lg:col-span-2">
                  <span className="font-mono text-2xl sm:text-3xl font-semibold text-[var(--primary)] tabular-nums">
                    {stage.index}
                  </span>
                </div>
                <div className="lg:col-span-4 space-y-1">
                  <h3 className="font-display font-bold text-xl text-[var(--ink)]">{stage.title}</h3>
                  <p className="font-mono text-xs text-[var(--ink-muted)]">{stage.tag}</p>
                </div>
                <p className="lg:col-span-6 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Flagship PulseCam + Editorial Capabilities Index */}
      <section className="border-t hairline-border bg-[var(--surface)]/55">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-20 sm:py-24 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                Modul Inti · PulseCam Engine
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight">
                Monitor Gelombang Nadi Real-Time &amp; Simulasi Instan
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-2xl">
                Halaman pemindai menampilkan kurva Blood Volume Pulse (BVP) secara langsung via Chart.js lengkap
                dengan indikator kualitas sinyal (SQI) dan <strong>Mode Proyektor</strong>. Jika perangkatmu tidak
                memiliki webcam, jalankan salah satu dari 3 preset fisiologis dalam hitungan detik.
              </p>
              <div className="pt-2">
                <Link
                  href="/scan"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] hover:underline"
                >
                  <span>Buka PulseCam Scanner</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border hairline-border bg-[var(--bg)] p-6 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                  Contoh Output Sesi 20 Detik
                </span>
                <RiskBadge level="Low" size="sm" />
              </div>
              <div className="grid grid-cols-3 gap-4 pt-2 border-t hairline-border">
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">BPM</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums">72</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">RMSSD</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums">48 ms</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">Skor Stres</p>
                  <p className="font-mono text-2xl font-semibold text-[var(--primary)] tabular-nums">28</p>
                </div>
              </div>
            </div>
          </div>

          {/* Daftar Fitur Lain (Hairline Index) */}
          <div className="divide-y divide-[var(--hairline)] border-t hairline-border">
            {CAPABILITIES.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="group py-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-center hover:bg-[var(--bg)]/50 transition-colors px-2 -mx-2 rounded-lg"
              >
                <div className="lg:col-span-5 space-y-1">
                  <h3 className="font-display font-bold text-lg text-[var(--ink)] group-hover:text-[var(--primary)] transition-colors">
                    {item.name}
                  </h3>
                  <p className="font-mono text-xs text-[var(--ink-muted)]">{item.meta}</p>
                </div>
                <p className="lg:col-span-6 text-sm text-[var(--ink-muted)] leading-relaxed">{item.summary}</p>
                <div className="lg:col-span-1 flex lg:justify-end">
                  <ArrowUpRight
                    className="w-5 h-5 text-[var(--ink-muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 4 Profil Otonom (Specification Matrix) */}
      <section className="border-t hairline-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-20 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            <div className="lg:col-span-5 space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--primary)]">
                Klasifikasi Otonom
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight">
                Empat Kondisi yang Dipetakan Model ML
              </h2>
            </div>
            <p className="lg:col-span-7 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed lg:self-end">
              Setiap pemindaian dikelompokkan ke salah satu dari 4 profil keseimbangan saraf otonom berdasarkan
              kombinasi BPM, RMSSD, SDNN, pNN50, rasio LF/HF, durasi tidur, dan kafein.
            </p>
          </div>

          <div className="divide-y divide-[var(--hairline)] border-y hairline-border">
            {AUTONOMIC_PROFILES.map((profile) => (
              <div
                key={profile.name}
                className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-center"
              >
                <div className="lg:col-span-4">
                  <h3 className="font-display font-bold text-lg text-[var(--ocean)]">{profile.name}</h3>
                </div>
                <div className="lg:col-span-3">
                  <RiskBadge level={profile.level} size="sm" />
                </div>
                <div className="lg:col-span-5 space-y-1">
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{profile.summary}</p>
                  <p className="font-mono text-xs text-[var(--ink-muted)]">{profile.signature}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Closing CTA & Non-Diagnostic Note */}
      <section className="border-t hairline-border bg-[var(--surface)]/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--primary)]">
              Siap Mencoba Langsung?
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
              Ukur ritme nadimu dalam 20 detik, langsung dari browser.
            </h2>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Dapat digunakan langsung tanpa akun sebagai Tamu. CardiaEdge adalah alat skrining kebugaran dan
              kesadaran stres otonom, bukan alat diagnosis medis atau pengganti EKG klinis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              href="/scan"
              className="min-h-[48px] px-7 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-sm font-bold inline-flex items-center gap-2 hover:opacity-95 transition-opacity"
            >
              <span>Mulai Scan 20 Detik</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/breathe"
              className="min-h-[48px] px-6 rounded-xl border hairline-border bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold inline-flex items-center hover:border-[var(--primary)] transition-colors"
            >
              <span>Studio Napas</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
