'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Moon, Sun, ArrowUpRight, Menu, X } from 'lucide-react';
import { apiClient } from '@/lib/api';

export function Navbar() {
  const [isDark, setIsDark] = useState<boolean>(true); // Default dark for oceanic Awwwards mood
  const [apiStatus, setApiStatus] = useState<string>('ONLINE');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('detoxnet_theme');
    // Default to dark mode for cinematic oceanic contrast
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
          setApiStatus(res.models_loaded ? 'ENGINE READY' : 'ONLINE');
        } else {
          setApiStatus('GUEST MODE');
        }
      })
      .catch(() => {
        setApiStatus('GUEST MODE');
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
        {/* Brand & Telemetry */}
        <div className="flex items-center gap-6">
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-full border border-teal-500/40 flex items-center justify-center text-teal-500 group-hover:scale-110 group-hover:border-teal-400 transition-all duration-300">
              <Compass className="w-4 h-4 animate-[spin_12s_linear_infinite]" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-extrabold text-xl tracking-tight text-[var(--ink)]">
                  DETOXNET
                </span>
                <span className="text-[9px] font-mono tracking-widest text-teal-600 dark:text-teal-400 uppercase">
                  v2027
                </span>
              </div>
            </div>
          </a>

          {/* Architectural divider */}
          <div className="hidden lg:block h-5 w-[1px] bg-slate-300 dark:bg-slate-800" />

          {/* Telemetry metadata */}
          <div className="hidden lg:flex items-center gap-4 text-[10px] font-mono tracking-wider text-[var(--ink-muted)] uppercase">
            <span>CORE // SDG 3 WELLBEING</span>
            <span>DEPTH // BATHYMETRIC REFLECTION</span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-widest uppercase text-[var(--ink-muted)]">
          <a href="#demo" className="hover:text-teal-500 transition-colors flex items-center gap-1 group">
            <span>[01] Demo Preset</span>
            <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
          <a href="#personas" className="hover:text-teal-500 transition-colors flex items-center gap-1 group">
            <span>[02] 4 Persona</span>
            <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
          <a href="#evidence" className="hover:text-teal-500 transition-colors flex items-center gap-1 group">
            <span>[03] Audit Ilmiah</span>
            <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Status badge */}
          <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono tracking-widest text-[var(--ink-muted)] px-3 py-1 rounded-full border hairline-border bg-[var(--surface)]">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-ping" />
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

          {/* Editorial CTA */}
          <a
            href="#demo"
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider rounded-full bg-[var(--ink)] text-[var(--bg)] hover:bg-teal-600 hover:text-white transition-all duration-300 shadow-sm active:scale-95"
          >
            <span>Mulai Refleksi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-10 h-10 rounded-full border hairline-border flex items-center justify-center text-[var(--ink)]"
            aria-label="Buka menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t hairline-border bg-[var(--bg)] px-6 py-6 space-y-4 font-mono text-xs uppercase tracking-widest">
          <a href="#demo" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[var(--ink)] hover:text-teal-500">
            [01] Demo Preset
          </a>
          <a href="#personas" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[var(--ink)] hover:text-teal-500">
            [02] 4 Persona Digital
          </a>
          <a href="#evidence" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[var(--ink)] hover:text-teal-500">
            [03] Audit Ilmiah
          </a>
          <div className="pt-4 border-t hairline-border">
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center py-3 rounded-full bg-teal-600 text-white font-bold"
            >
              Mulai Refleksi Sekarang
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
