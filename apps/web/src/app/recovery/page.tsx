import Link from 'next/link';
import { Sparkles, Wind } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function RecoveryPlaceholderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
            <Sparkles className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            <span>Step 0 Placeholder · /recovery</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            Protokol Pemulihan &amp; Check-in Harian
          </h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Halaman ini disiapkan untuk Anggota 3 (Step 2): Kartu Aksi Seketika (3–5 menit), rencana regulasi otonom
            7 hari dari Gemini/fallback, form check-in pagi tanggal lokal, dan penghitung streak suportif.
          </p>
          <Link
            href="/breathe"
            className="min-h-[44px] px-5 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2"
          >
            <Wind className="w-4 h-4" aria-hidden="true" />
            <span>Buka Studio Napas</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
