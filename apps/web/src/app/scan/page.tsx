import Link from 'next/link';
import { Camera, Activity, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function ScanPlaceholderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
            <Camera className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            <span>Step 0 Placeholder · /scan</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            PulseCam Contactless rPPG Scanner
          </h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Halaman ini siap diisi di Step 2 oleh Anggota 2 dengan viewport kamera MediaPipe Face Mesh, pemrosesan
            POS rPPG 20 detik, monitor gelombang nadi Chart.js real-time, Mode Proyektor, dan 3 preset Simulasi Sinyal Demo.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/dashboard"
              className="min-h-[44px] px-5 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2"
            >
              <Activity className="w-4 h-4" aria-hidden="true" />
              <span>Lihat Placeholder Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
