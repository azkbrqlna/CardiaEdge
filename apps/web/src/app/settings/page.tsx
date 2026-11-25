import { Settings } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function SettingsPlaceholderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
            <Settings className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            <span>Step 0 Placeholder · /settings</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            Pengaturan &amp; Privasi Biometrik
          </h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Halaman ini disiapkan untuk Anggota 2 (Step 3): toggle Mode Malam, tampilkan/sembunyikan overlay ROI Face
            Mesh, status akun/Guest, serta dialog konfirmasi hapus data &amp; hapus akun.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
