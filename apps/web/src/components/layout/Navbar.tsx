'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Moon, Sun, Activity, Menu, X } from 'lucide-react';
import { apiClient } from '@/lib/api';

export function Navbar() {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<string>('Memeriksa...');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    // Sinkronkan preferensi tema dari localStorage atau sistem
    const savedTheme = localStorage.getItem('detoxnet_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }

    // Ping health check API di latar belakang (warm-up)
    apiClient
      .checkHealth()
      .then((res) => {
        if (res.status === 'ok') {
          setApiStatus(res.models_loaded ? 'Mesin AI Siaga' : 'API Siap');
        } else {
          setApiStatus('Mode Tamu (Lokal)');
        }
      })
      .catch(() => {
        setApiStatus('Mode Tamu (Lokal)');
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
    <header className="border-b border-[var(--surface-border)] bg-[var(--surface)]/90 backdrop-blur-md sticky top-0 z-40 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-700 flex items-center justify-center text-white shadow-sm transition group-hover:scale-105">
            <Compass className="w-5 h-5 text-teal-100" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg text-[var(--ocean)] tracking-tight">DetoxNet</span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800">
                SDG 3
              </span>
            </div>
            <span className="text-[10px] text-[var(--ink-muted)] -mt-0.5 hidden sm:block">Digital Wellbeing Companion</span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--ink-muted)]">
          <a href="#demo" className="hover:text-[var(--ocean)] transition">Data Demo</a>
          <a href="#personas" className="hover:text-[var(--ocean)] transition">4 Persona</a>
          <a href="#how-it-works" className="hover:text-[var(--ocean)] transition">Cara Kerja</a>
          <a href="#sources" className="hover:text-[var(--ocean)] transition">Fakta Ilmiah</a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Status Ping */}
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-muted)] px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--surface-border)]">
            <Activity className="w-3 h-3 text-teal-600 dark:text-teal-400 animate-pulse" />
            <span>{apiStatus}</span>
          </div>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            className="w-9 h-9 rounded-lg border border-[var(--surface-border)] bg-[var(--surface)] text-[var(--ink)] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95"
            aria-label="Toggle tema gelap"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Primary CTA */}
          <a
            href="#demo"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-white hover:bg-[var(--primary-strong)] transition shadow-sm active:scale-95"
          >
            Mulai Refleksi
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-lg border border-[var(--surface-border)] flex items-center justify-center text-[var(--ink)]"
            aria-label="Buka menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--surface-border)] bg-[var(--surface)] px-4 py-4 space-y-3">
          <a
            href="#demo"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[var(--ink)] py-1.5"
          >
            Uji Coba Data Demo
          </a>
          <a
            href="#personas"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[var(--ink)] py-1.5"
          >
            4 Persona Digital
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[var(--ink)] py-1.5"
          >
            Bagaimana Ini Bekerja
          </a>
          <a
            href="#sources"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[var(--ink)] py-1.5"
          >
            Mengapa Ini Penting (Fakta Ilmiah)
          </a>
          <div className="pt-2 border-t border-[var(--surface-border)]">
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-white"
            >
              Mulai Refleksi Mandiri
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
