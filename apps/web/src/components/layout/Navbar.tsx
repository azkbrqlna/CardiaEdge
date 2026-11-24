'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Moon, Sun, ArrowUpRight, Menu, X } from 'lucide-react';
import { apiClient } from '@/lib/api';

export function Navbar() {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [apiStatus, setApiStatus] = useState<string>('Privasi Lokal');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('detoxnet_theme');
    if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }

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
    <header className="border-b hairline-border bg-[var(--bg)]/90 backdrop-blur-md sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
        {/* Brand & Editorial Title */}
        <div className="flex items-center gap-6">
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-full border border-teal-500/40 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-all duration-300">
              <Compass className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-extrabold text-xl tracking-tight text-[var(--ink)]">
                  DETOXNET
                </span>
                <span className="text-[10px] font-mono tracking-widest text-teal-600 dark:text-teal-400 uppercase">
                  2027
                </span>
              </div>
            </div>
          </a>

          <div className="hidden lg:block h-4 w-[1px] bg-slate-300 dark:bg-slate-800" />

          <div className="hidden lg:flex items-center gap-3 text-[11px] font-sans tracking-wide text-[var(--ink-muted)]">
            <span>Inisiatif Kesejahteraan Digital</span>
            <span>•</span>
            <span>Techcomfest 2027</span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-wide text-[var(--ink-muted)]">
          <a href="#evidence" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
            Audit Ilmiah
          </a>
          <a href="#personas" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
            Empat Arketipe
          </a>
          <a href="#demo" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
            Uji Coba Cepat
          </a>
          <a href="#manifesto" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
            Etika &amp; Privasi
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Status badge */}
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-sans text-[var(--ink-muted)] px-3 py-1 rounded-full border hairline-border bg-[var(--surface)]">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
            <span>{apiStatus}</span>
          </div>

          {/* Theme switcher */}
          <button
            type="button"
            onClick={toggleDarkMode}
            className="w-10 h-10 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink)] flex items-center justify-center hover:border-teal-500/50 transition-all active:scale-95"
            aria-label="Toggle tema gelap"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* CTA */}
          <a
            href="#demo"
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-display font-bold uppercase tracking-wider rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-teal-600 hover:text-white transition-all duration-300 shadow-sm active:scale-95"
          >
            <span>Mulai Evaluasi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg border hairline-border text-[var(--ink)]"
            aria-label="Menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t hairline-border bg-[var(--surface)] px-6 py-6 space-y-4">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-[var(--ink)]">
            <a
              href="#evidence"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b hairline-border"
            >
              Audit Ilmiah
            </a>
            <a
              href="#personas"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b hairline-border"
            >
              Empat Arketipe Persona
            </a>
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b hairline-border"
            >
              Uji Coba Cepat
            </a>
            <a
              href="#manifesto"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2"
            >
              Etika &amp; Privasi
            </a>
          </nav>
          <div className="pt-2">
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-teal-500 text-slate-950 font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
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
