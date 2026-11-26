'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HeartPulse, Menu, Moon, Sun, X } from 'lucide-react';
import { STORAGE_KEYS } from '@/lib/constants';

const NAV_LINKS = [
  { href: '/scan', label: 'PulseCam Scan' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/recovery', label: 'Pemulihan' },
  { href: '/breathe', label: 'Studio Napas' },
  { href: '/settings', label: 'Pengaturan' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleTheme = () => {
    const nextDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, nextDark ? 'dark' : 'light');
    } catch {
      // abaikan
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b hairline-border bg-[var(--surface)]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <span className="w-8 h-8 rounded-full border border-[var(--primary)]/30 bg-[var(--bg)] flex items-center justify-center text-[var(--primary)]">
            <HeartPulse className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-display font-extrabold text-lg tracking-tight text-[var(--ink)]">
            CARDIAEDGE
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[var(--ink-muted)]">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[var(--ink)] transition-colors">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ubah mode terang atau gelap"
            className="min-h-[44px] min-w-[44px] rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--primary)] transition-colors cursor-pointer"
          >
            <Sun className="w-4 h-4 hidden dark:block" aria-hidden="true" />
            <Moon className="w-4 h-4 block dark:hidden" aria-hidden="true" />
          </button>

          <Link
            href="/scan"
            className="min-h-[44px] px-4 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-xs font-bold flex items-center"
          >
            Scan 20 Detik
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="md:hidden min-h-[44px] min-w-[44px] rounded-xl border hairline-border bg-[var(--bg)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--primary)] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Menu navigasi mobile"
          className="md:hidden border-t hairline-border bg-[var(--surface)] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium text-[var(--ink)] hover:bg-[var(--bg)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
