import Link from 'next/link';
import { Wind, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function BreathePlaceholderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
            <Wind className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            <span>Step 0 Placeholder · /breathe</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            Studio Napas &amp; Biofeedback Live
          </h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Halaman ini disiapkan untuk Anggota 2 (Step 4): panduan pernapasan Cyclic Sighing, Box 4-4-4-4, dan 4-7-8
            berbasis timestamp, suara Web Audio opsional, serta pemantau denyut nadi live.
          </p>
          <Link
            href="/dashboard"
            className="min-h-[44px] px-5 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Dashboard</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
