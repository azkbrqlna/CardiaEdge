'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Moon, Sun, Menu, X, ArrowRight, User } from 'lucide-react';

export function Navbar() {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [userState, setUserState] = useState<{ isLoggedIn: boolean; name: string }>({
    isLoggedIn: false,
    name: '',
  });

  useEffect(() => {
    // Membaca preferensi tema
    const savedTheme = localStorage.getItem('detoxnet_theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }

    // Membaca status login
    const token = localStorage.getItem('detoxnet_auth_token');
    const userName = localStorage.getItem('detoxnet_user_name');
    if (token) {
      setUserState({ isLoggedIn: true, name: userName || 'Akun Saya' });
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleDarkMode = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('detoxnet_theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('detoxnet_theme', 'dark');
      setIsDark(true);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[var(--bg)]/90 backdrop-blur-md border-b hairline-border shadow-xs py-3'
          : 'bg-transparent py-4 sm:py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between gap-4">
        {/* Logo & Identitas */}
        <a href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-8 h-8 rounded-full bg-[#141716] dark:bg-white text-white dark:text-[#141716] flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105">
            <Compass className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-[var(--ink)] leading-none">
              DetoxNet
            </span>
          </div>
        </a>

        {/* Menu Navigasi Desktop (Floating Center Pill Bergaya Mindly) */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-medium px-6 py-2 rounded-full border hairline-border bg-white/75 dark:bg-stone-900/75 backdrop-blur-md shadow-xs text-[var(--ink-muted)]">
          <a
            href="/#evidence"
            className="hover:text-[var(--ink)] transition-colors"
          >
            Kenapa Penting?
          </a>
          <a
            href="/#pola"
            className="hover:text-[var(--ink)] transition-colors"
          >
            4 Pola Layar
          </a>
          <a
            href="/assessment"
            className="hover:text-[var(--ink)] transition-colors"
          >
            Evaluasi Mandiri
          </a>
          <a
            href="/auth"
            className="hover:text-[var(--ink)] transition-colors"
          >
            Masuk Akun
          </a>
        </nav>

        {/* Aksi Kanan */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Tombol Tema */}
          <button
            type="button"
            onClick={toggleDarkMode}
            className="w-9 h-9 rounded-full border hairline-border bg-white/75 dark:bg-stone-900/75 hover:bg-[var(--mist)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Ganti tema gelap atau terang"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Tombol Akun / Dashboard */}
          {userState.isLoggedIn ? (
            <a
              href="/dashboard"
              className="hidden sm:flex items-center gap-2 text-xs font-medium px-4 py-2 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink)] hover:border-[#141716] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#1D4A38] dark:text-emerald-400" />
              <span className="max-w-[100px] truncate">{userState.name}</span>
            </a>
          ) : (
            <a
              href="/auth"
              className="hidden sm:inline-flex text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] px-3 py-2 transition-colors"
            >
              Masuk
            </a>
          )}

          {/* Tombol Utama Mulai Tes (Mindly Rounded Full CTA) */}
          <a
            href="/assessment"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#141716] hover:bg-black dark:bg-white dark:hover:bg-stone-200 text-white dark:text-[#141716] text-xs sm:text-sm font-semibold shadow-xs transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>Mulai Tes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>

          {/* Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-xl border hairline-border bg-[var(--surface)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
            aria-label="Buka navigasi menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Menu Dropdown Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b hairline-border bg-[var(--surface)] px-6 py-5 mt-3 space-y-4 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-[var(--ink)]">
            <a
              href="/#evidence"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              Kenapa Penting?
            </a>
            <a
              href="/#pola"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              4 Pola Layar
            </a>
            <a
              href="/assessment"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              Evaluasi Mandiri
            </a>
            <a
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              Masuk Akun
            </a>
          </nav>

          <div className="pt-3 border-t hairline-border flex items-center justify-between">
            <a
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              {userState.isLoggedIn ? 'Dashboard Saya' : 'Masuk ke Akun'}
            </a>
            <a
              href="/assessment"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#1D4A38] text-white text-xs font-semibold"
            >
              Mulai Tes Sekarang
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
