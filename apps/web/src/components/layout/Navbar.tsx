'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Moon, Sun, ArrowUpRight, Menu, X, User } from 'lucide-react';
import { apiClient } from '@/lib/api';

export function Navbar() {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<string>('Privasi Lokal');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('detoxnet_theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }

    const handleScroll = () => {
      // Saat lembaran tirai mulai menutupi hero (> 40px scroll)
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    apiClient
      .checkHealth()
      .then((res) => {
        if (res.status === 'ok') {
          setApiStatus(res.models_loaded ? 'Mesin AI Siap' : 'Aktif');
        } else {
          setApiStatus('Privasi Lokal');
        }
      })
      .catch(() => {
        setApiStatus('Privasi Lokal');
      });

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

  // Kelas dinamis berdasarkan posisi scroll terhadap tirai hero
  const navContainerClasses = isScrolled
    ? 'bg-[#F6F4EF]/95 dark:bg-[#0E1013]/95 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800 shadow-[0_4px_24px_rgba(0,0,0,0.04)] text-[var(--ink)]'
    : 'bg-stone-950/30 backdrop-blur-md border-b border-white/10 text-white';

  const brandTextClasses = isScrolled ? 'text-[var(--ink)]' : 'text-white';
  const iconBorderClasses = isScrolled
    ? 'border-[#1D4A38]/30 text-[#1D4A38] dark:text-teal-400 bg-white dark:bg-stone-900 shadow-xs'
    : 'border-white/30 text-white bg-white/10';
  const navLinkClasses = isScrolled
    ? 'text-[var(--ink-muted)] hover:text-[#1D4A38] dark:hover:text-teal-400'
    : 'text-stone-300 hover:text-white';
  const badgeClasses = isScrolled
    ? 'border hairline-border bg-[var(--surface)] text-[var(--ink-muted)]'
    : 'border border-white/15 bg-black/30 text-stone-200';
  const ctaClasses = isScrolled
    ? 'bg-[#1D4A38] text-white hover:bg-[#15382B]'
    : 'bg-white text-stone-950 hover:bg-stone-100 shadow-lg';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${navContainerClasses}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-18 sm:h-20 flex items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <a href="/" className="flex items-center gap-3 group">
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 group-hover:scale-105 ${iconBorderClasses}`}>
              <Compass className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className={`font-display font-extrabold text-xl tracking-tight transition-colors ${brandTextClasses}`}>
                DETOXNET
              </span>
            </div>
          </a>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9 text-xs font-medium tracking-wide shrink-0">
          <a href="/#evidence" className={`transition-colors ${navLinkClasses}`}>
            Audit Ilmiah
          </a>
          <a href="/#personas" className={`transition-colors ${navLinkClasses}`}>
            Empat Arketipe
          </a>
          <a href="/#demo" className={`transition-colors ${navLinkClasses}`}>
            Uji Coba Cepat
          </a>
          <a href="/#manifesto" className={`transition-colors ${navLinkClasses}`}>
            Etika &amp; Privasi
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Status badge */}
          <div className={`hidden lg:flex items-center gap-2 text-[11px] font-mono px-3 py-1 rounded-full transition-colors ${badgeClasses}`}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>{apiStatus}</span>
          </div>

          {/* Link Masuk / Akun */}
          <a
            href="/auth"
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
              isScrolled
                ? 'border-transparent text-[var(--ink-muted)] hover:text-[#1D4A38] hover:bg-stone-200/50 dark:hover:bg-stone-800'
                : 'border-white/20 text-stone-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Masuk</span>
          </a>

          {/* Theme switcher */}
          <button
            type="button"
            onClick={toggleDarkMode}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 ${
              isScrolled
                ? 'border hairline-border bg-[var(--surface)] text-[var(--ink)] hover:border-[#1D4A38]/50 shadow-xs'
                : 'border border-white/20 bg-black/30 text-white hover:bg-black/50'
            }`}
            aria-label="Toggle tema gelap"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* CTA Button */}
          <a
            href="/#demo"
            className={`hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-display font-bold uppercase tracking-wider rounded-full transition-all duration-300 active:scale-95 ${ctaClasses}`}
          >
            <span>Mulai Evaluasi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg border transition-colors ${
              isScrolled ? 'hairline-border text-[var(--ink)]' : 'border-white/20 text-white'
            }`}
            aria-label="Menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t hairline-border bg-[var(--surface)] text-[var(--ink)] px-6 py-6 space-y-4 shadow-xl">
          <nav className="flex flex-col space-y-3 text-sm font-medium">
            <a
              href="/#evidence"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b hairline-border"
            >
              Audit Ilmiah
            </a>
            <a
              href="/#personas"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b hairline-border"
            >
              Empat Arketipe Persona
            </a>
            <a
              href="/#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b hairline-border"
            >
              Uji Coba Cepat
            </a>
            <a
              href="/#manifesto"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b hairline-border"
            >
              Etika &amp; Privasi
            </a>
            <a
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 flex items-center gap-2 text-[#1D4A38] dark:text-teal-400 font-semibold"
            >
              <User className="w-4 h-4" />
              <span>Masuk ke Akun</span>
            </a>
          </nav>
          <div className="pt-2">
            <a
              href="/#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-[#1D4A38] text-white font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <span>Mulai Evaluasi Diri</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
