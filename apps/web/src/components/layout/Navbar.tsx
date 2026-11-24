'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Moon, Sun, Menu, X, User } from 'lucide-react';

export function Navbar() {
  const [isDark, setIsDark] = useState<boolean>(false);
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

  // Dynamic classes based on scroll state
  const navContainerClasses = isScrolled
    ? 'bg-[#F5EFE3]/90 dark:bg-[#1E3328]/95 backdrop-blur-md border-b border-[#DAC8B0]/80 dark:border-[#2E4F3E] shadow-xs text-[#241D17] dark:text-white'
    : 'bg-stone-950/25 backdrop-blur-sm border-b border-white/10 text-white';

  const brandTextClasses = isScrolled ? 'text-[#241D17] dark:text-white' : 'text-white';
  const iconBorderClasses = isScrolled
    ? 'border-[#184635]/30 text-[#184635] dark:border-teal-400/40 dark:text-teal-400 bg-white/70 dark:bg-[#16271F] shadow-xs'
    : 'border-white/30 text-white bg-white/10';
  const navLinkClasses = isScrolled
    ? 'text-[#574738] hover:text-[#184635] dark:text-stone-300 dark:hover:text-teal-300 font-medium'
    : 'text-stone-200 hover:text-white font-medium';
  const ctaClasses = isScrolled
    ? 'bg-[#184635] text-white hover:bg-[#103326] shadow-sm'
    : 'bg-white text-stone-950 hover:bg-stone-100 shadow-md';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${navContainerClasses}`}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 h-18 sm:h-20 flex items-center justify-between gap-6">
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
            Fakta &amp; Data
          </a>
          <a href="/#personas" className={`transition-colors ${navLinkClasses}`}>
            Tipe Kebiasaan
          </a>
          <a href="/#pillars" className={`transition-colors ${navLinkClasses}`}>
            4 Pilar Keseimbangan
          </a>
          <a href="/#manifesto" className={`transition-colors ${navLinkClasses}`}>
            Komitmen Kami
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Link Masuk / Akun */}
          <a
            href="/auth"
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
              isScrolled
                ? 'border-transparent text-[#574738] hover:text-[#184635] hover:bg-[#E5D6BD]/50 dark:text-stone-300 dark:hover:text-teal-400 dark:hover:bg-stone-800'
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
                ? 'border border-[#DAC8B0] bg-[#EFE7D8]/80 text-[#241D17] dark:border-white/15 dark:bg-white/10 dark:text-amber-300 dark:hover:bg-white/15 hover:border-[#184635]/50 shadow-xs'
                : 'border border-white/20 bg-black/30 text-white hover:bg-black/50'
            }`}
            aria-label="Toggle tema gelap"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#241D17] dark:text-stone-300" />}
          </button>

          {/* CTA Button without decorative arrow */}
          <a
            href="/assessment"
            className={`hidden sm:inline-flex items-center px-5 py-2.5 text-xs font-display font-bold uppercase tracking-wider rounded-full transition-all duration-300 active:scale-95 ${ctaClasses}`}
          >
            <span>Cek Kebiasaan</span>
          </a>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg border transition-colors ${
              isScrolled ? 'border-[#DAC8B0] text-[#241D17] dark:border-stone-700 dark:text-stone-200' : 'border-white/20 text-white'
            }`}
            aria-label="Menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
      </div>
    </div>

      {/* Mobile Drawer */ }
  {
    mobileMenuOpen && (
        <div className="md:hidden border-t border-[#DAC8B0] bg-[#F5EFE3] dark:bg-[#15181C] text-[#241D17] dark:text-[#F5EFE6] px-6 py-6 space-y-4 shadow-xl">
          <nav className="flex flex-col space-y-3 text-sm font-medium">
            <a
              href="/#evidence"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b border-[#DAC8B0]"
            >
              Fakta &amp; Data
            </a>
            <a
              href="/#personas"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b border-[#DAC8B0]"
            >
              Tipe Kebiasaan
            </a>
            <a
              href="/#pillars"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b border-[#DAC8B0]"
            >
              4 Pilar Keseimbangan
            </a>
            <a
              href="/#manifesto"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 border-b border-[#DAC8B0]"
            >
              Komitmen Kami
            </a>
            <a
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 flex items-center gap-2 text-[#184635] dark:text-teal-400 font-semibold"
            >
              <User className="w-4 h-4" />
              <span>Masuk ke Akun</span>
            </a>
          </nav>
          <div className="pt-2">
            <a
              href="/assessment"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-[#184635] text-white font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center text-center"
            >
              <span>Cek Kebiasaan Layarmu</span>
            </a>
          </div>
        </div>
      )}
      </header>
    );
  }
