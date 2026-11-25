import Link from 'next/link';
import { ArrowRight, Activity, ShieldCheck, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-12">
        <section className="rounded-3xl border hairline-border bg-[var(--surface)] p-8 sm:p-12 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--mist)] text-xs font-medium text-[var(--ink)]">
            <ShieldCheck className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            <span>PulseCam rPPG · 100% Diproses Lokal di Browser</span>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight max-w-3xl">
            Membaca <span className="font-editorial italic font-normal">ritme jantung,</span> meredakan{' '}
            <span className="font-editorial italic font-normal">badai stres.</span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Skrining denyut jantung (BPM), variabilitas detak (HRV), dan keseimbangan saraf otonom tanpa smartwatch
            atau perangkat tambahan—cukup tatap kamera selama 20 detik.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/scan"
              className="min-h-[44px] px-6 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-sm font-bold inline-flex items-center gap-2"
            >
              <span>Mulai Scan 20 Detik</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/auth"
              className="min-h-[44px] px-5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-strong)] text-[var(--on-primary)] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Masuk / Mode Tamu</span>
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 space-y-2">
            <Activity className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg">1. Tatap Kamera 20 Detik</h2>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              MediaPipe Face Mesh mengunci ROI dahi dan pipi untuk membaca sinyal kapiler wajah secara real-time.
            </p>
          </div>
          <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 space-y-2">
            <Sparkles className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg">2. Skor Stres Otonom</h2>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Ekstraksi BPM, RMSSD, SDNN, dan rasio Simpatetik vs Parasimpatetik untuk memetakan profil otonommu.
            </p>
          </div>
          <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg">3. Protokol Pemulihan</h2>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Dapatkan panduan pernapasan 3 menit dan rencana regulasi 7 hari yang tersinkron dengan Studio Napas.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
