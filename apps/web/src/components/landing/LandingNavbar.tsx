'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { applyDarkTheme, syncDarkTheme } from '@/lib/theme';
import { useSession } from '@/lib/useSession';

const SECTION_LINKS = [
  { href: '#teknologi', label: 'Teknologi' },
  { href: '#privasi', label: 'Privasi' },
  { href: '#arsitektur', label: 'Arsitektur' },
  { href: '#alur', label: 'Cara Kerja' },
  { href: '#profil-otonom', label: 'Profil Otonom' },
  { href: '#audit-ilmiah', label: 'Riset' },
] as const;

export function LandingNavbar() {
  const { status } = useSession();
  const isAuthenticated = status === 'authenticated';
  const [darkMode, setDarkMode] = useState(false);
  const [navTheme, setNavTheme] = useState<'dark' | 'light'>('dark');
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      setDarkMode(syncDarkTheme());
    });
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    applyDarkTheme(next);
  };

  useEffect(() => {
    const themeSections = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-theme]'));
    const anchorIds = SECTION_LINKS.map((l) => l.href.slice(1));

    const updateFromScroll = () => {
      const probeY = 44;
      for (const sec of themeSections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          setNavTheme(sec.dataset.navTheme === 'light' ? 'light' : 'dark');
          break;
        }
      }

      let current = '';
      for (const id of anchorIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) {
          current = `#${id}`;
        }
      }
      setActiveSection(current);
    };

    updateFromScroll();
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    window.addEventListener('resize', updateFromScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateFromScroll);
      window.removeEventListener('resize', updateFromScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string | null) => {
    e.preventDefault();
    setMobileOpen(false);

    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const el = document.getElementById(targetId);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const isLight = navTheme === 'light' && !darkMode;

  return (
    <header ref={headerRef} className="fixed top-0 inset-x-0 z-50 pointer-events-none">
      <div className="max-w-[1680px] mx-auto px-3.5 sm:px-10 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo Top-Left */}
        <Link
          href="/"
          onClick={(e) => handleSectionClick(e, null)}
          className={`pointer-events-auto min-h-[44px] sm:h-10 pl-2 pr-3 sm:pr-4 rounded-full border inline-flex items-center gap-2 sm:gap-2.5 min-w-0 transition-colors duration-300 ${
            isLight
              ? 'bg-white/95 text-[#0A3D3A] border-[#004B47]/15 shadow-xs'
              : 'bg-[#004B47]/85 text-white border-white/15'
          }`}
        >
          <Image
            src="/logo-mark.png"
            alt=""
            width={527}
            height={408}
            priority
            className={`h-4 sm:h-5 w-auto shrink-0 transition-[filter] duration-300 ${
              isLight ? '' : 'brightness-0 invert'
            }`}
          />
          <span className="font-sans font-bold text-xs sm:text-sm tracking-[-0.02em] truncate">
            CARDIAEDGE
          </span>
        </Link>

        {/* One-Page Section Links + Auth CTA */}
        <div className="pointer-events-auto hidden lg:flex items-center gap-3">
          <nav aria-label="Navigasi bagian halaman" className="flex items-center">
            {SECTION_LINKS.map((item, idx) => {
              const isActive = activeSection === item.href;
              return (
                <React.Fragment key={item.href}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className={`w-2 h-3 -mx-1 transition-colors duration-300 ${
                        isLight
                          ? 'bg-white border-y border-[#004B47]/15'
                          : 'bg-[#004B47]/65 border-y border-white/15'
                      }`}
                    />
                  )}
                  <a
                    href={item.href}
                    onClick={(e) => handleSectionClick(e, item.href.slice(1))}
                    className={`relative z-10 h-10 px-4 rounded-full text-[13px] font-medium inline-flex items-center transition-colors duration-200 ${
                      isActive
                        ? isLight
                          ? 'bg-[#004B47] text-white border border-[#004B47]'
                          : 'bg-[#FFFFFF] text-[#083532] border border-[#FFFFFF] font-semibold'
                        : isLight
                        ? 'bg-white text-[#0A3D3A] border border-[#004B47]/15 hover:bg-[#E8F3F1]'
                        : 'bg-[#004B47]/70 text-white border border-white/15 hover:bg-[#004B47]/95'
                    }`}
                  >
                    {item.label}
                  </a>
                </React.Fragment>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode malam'}
            className={`h-10 w-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
              isLight
                ? 'bg-white text-[#0A3D3A] border-[#004B47]/15 hover:bg-[#E8F3F1]'
                : 'bg-[#004B47]/75 text-white border-white/15 hover:bg-[#004B47]'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#2DD4BF]" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            href={isAuthenticated ? '/dashboard' : '/auth'}
            className="h-10 px-5 rounded-full bg-[#C9382E] text-white text-[13px] font-semibold inline-flex items-center hover:brightness-105 active:scale-[0.98] transition-all"
          >
            {isAuthenticated ? 'Dashboard' : 'Masuk / Daftar'}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="pointer-events-auto flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode malam'}
            className={`min-h-[44px] min-w-[44px] rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer active:scale-[0.96] ${
              isLight
                ? 'bg-white text-[#0A3D3A] border-[#004B47]/15'
                : 'bg-[#004B47]/85 text-white border-white/15'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#2DD4BF]" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link
            href={isAuthenticated ? '/dashboard' : '/auth'}
            className="min-h-[44px] px-3.5 sm:px-4 rounded-full bg-[#C9382E] text-white text-xs font-semibold inline-flex items-center active:scale-[0.98]"
          >
            {isAuthenticated ? 'Dashboard' : 'Masuk'}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center transition-colors cursor-pointer active:scale-[0.96] ${
              isLight
                ? 'bg-white text-[#0A3D3A] border border-[#004B47]/15'
                : 'bg-[#004B47]/85 text-white border border-white/15'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden mx-3.5 sm:mx-5 mt-1 p-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#13171D] text-[#083532] dark:text-[#F4F4F5] border border-[#004B47]/15 dark:border-white/12 shadow-lg flex flex-col gap-1 max-h-[calc(100dvh-5rem)] overflow-y-auto">
          {SECTION_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleSectionClick(e, item.href.slice(1))}
              className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-medium hover:bg-[#E8F3F1] dark:hover:bg-white/[0.06]"
            >
              {item.label}
            </a>
          ))}
          <div className="my-1 border-t border-[#004B47]/10 dark:border-white/10" />
          <Link
            href={isAuthenticated ? '/dashboard' : '/auth'}
            onClick={() => setMobileOpen(false)}
            className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-semibold text-[#004B47] dark:text-[#5EEAD4] hover:bg-[#E8F3F1] dark:hover:bg-white/[0.06]"
          >
            {isAuthenticated ? 'Buka Dashboard' : 'Masuk / Daftar ke Dashboard'}
          </Link>
        </div>
      )}
    </header>
  );
}
