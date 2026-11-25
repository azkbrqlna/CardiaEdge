import Link from 'next/link';
import { BarChart3, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { RiskBadge } from '@/components/ui/RiskBadge';

export default function DashboardPlaceholderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
              <BarChart3 className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>Step 0 Placeholder · /dashboard</span>
            </div>
            <RiskBadge level="Low" size="sm" />
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            Dashboard Biometrik &amp; Stres Otonom
          </h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Halaman ini disiapkan untuk Anggota 3 (Step 2 &amp; Step 4): StressGauge, AutonomicBalanceBar, metrik HRV
            (`BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI`), tren 14 hari Chart.js, What-If Recovery Simulator, dan ExportCard.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/scan"
              className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-xs font-bold inline-flex items-center gap-2"
            >
              <span>Mulai Scan 20 Detik</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/recovery"
              className="min-h-[44px] px-5 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2"
            >
              <span>Buka Protokol Pemulihan</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
