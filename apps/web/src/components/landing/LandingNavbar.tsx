'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X } from 'lucide-react';

const CHAIN_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/recovery', label: 'Pemulihan' },
  { href: '/breathe', label: 'Studio Napas' },
] as const;

const MORE_LINKS = [
  { href: '/settings', label: 'Privasi & Pengaturan' },
  { href: '/auth', label: 'Masuk / Daftar' },
] as const;

export function LandingNavbar() {
  const [navTheme, setNavTheme] = useState<'dark' | 'light'>('dark');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-theme]'));
    if (sections.length === 0) return;

    const updateThemeFromScroll = () => {
      const probeY = 44;
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          const theme = sec.dataset.navTheme === 'light' ? 'light' : 'dark';
          setNavTheme(theme);
          return;
        }
      }
    };

    updateThemeFromScroll();
    window.addEventListener('scroll', updateThemeFromScroll, { passive: true });
    window.addEventListener('resize', updateThemeFromScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateThemeFromScroll);
      window.removeEventListener('resize', updateThemeFromScroll);
    };
  }, []);

  useEffect(() => {
    if (!dropdownOpen && !mobileOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownOpen && dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (mobileOpen && headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen, mobileOpen]);

  const isLight = navTheme === 'light';

  return (
    <header ref={headerRef} className="fixed top-0 inset-x-0 z-50 pointer-events-none">
        <div className="max-w-[1680px] mx-auto px-5 sm:px-10 h-20 flex items-center justify-between gap-4">
          {/* Logo Top-Left */}
          <Link
            href="/"
            className={`pointer-events-auto inline-flex items-center gap-3 transition-colors duration-300 ${isLight ? 'text-[#0A3D3A]' : 'text-white'
              }`}
          >
            <span className="relative w-8 h-8 flex items-center justify-center">
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-[9px] border transition-colors duration-300 ${isLight ? 'border-[#004B47]/40' : 'border-white/50'
                  }`}
              />
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-full bg-[#0FA8A3]"
              />
            </span>
            <span className="font-sans font-bold text-base tracking-[-0.02em]">CARDIAEDGE</span>
          </Link>

          {/* Nav Top-Right: Blob-Joined Pill Chain + Coral CTA */}
          <div className="pointer-events-auto hidden lg:flex items-center gap-3">
            <nav aria-label="Navigasi utama" className="flex items-center">
              {CHAIN_LINKS.map((item, idx) => (
                <React.Fragment key={item.href}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-3.5 -mx-1 transition-colors duration-300 ${isLight ? 'bg-white border-y border-[#004B47]/15' : 'bg-[#004B47]/55 backdrop-blur-md'
                        }`}
                    />
                  )}
                  <Link
                    href={item.href}
                    className={`relative z-10 h-10 px-5 rounded-full text-[14px] font-medium inline-flex items-center transition-all duration-300 ${isLight
                      ? 'bg-white text-[#0A3D3A] border border-[#004B47]/15 hover:bg-[#E8F3F1]'
                      : 'bg-[#004B47]/55 text-white backdrop-blur-md border border-white/15 hover:bg-[#004B47]/80'
                      }`}
                  >
                    {item.label}
                  </Link>
                </React.Fragment>
              ))}

              {/* Connector to dropdown trigger */}
              <span
                aria-hidden="true"
                className={`w-2.5 h-3.5 -mx-1 transition-colors duration-300 ${isLight ? 'bg-white border-y border-[#004B47]/15' : 'bg-[#004B47]/55 backdrop-blur-md'
                  }`}
              />

              {/* Dropdown Pill */}
              <div ref={dropdownRef} className="relative z-20">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((p) => !p)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="true"
                  className={`h-10 px-4 rounded-full text-[14px] font-medium inline-flex items-center gap-1.5 transition-all duration-300 cursor-pointer ${isLight
                    ? 'bg-white text-[#0A3D3A] border border-[#004B47]/15 hover:bg-[#E8F3F1]'
                    : 'bg-[#004B47]/55 text-white backdrop-blur-md border border-white/15 hover:bg-[#004B47]/80'
                    }`}
                >
                  <span>Lainnya</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 flex flex-col items-end gap-1.5">
                    {MORE_LINKS.map((sub, i) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setDropdownOpen(false)}
                        style={{ animationDelay: `${i * 75}ms` }}
                        className="h-9 px-4 rounded-full bg-white text-[#0A3D3A] border border-[#004B47]/15 text-[13px] font-medium inline-flex items-center whitespace-nowrap shadow-sm hover:bg-[#E8F3F1] transition-colors animate-[fadeSlideUp_260ms_ease-out_both]"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            <Link
              href="/scan"
              className="h-10 px-5 rounded-full bg-[#FF5A52] text-white text-[14px] font-medium inline-flex items-center hover:brightness-105 transition-all"
            >
              Mulai Scan
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="pointer-events-auto flex lg:hidden items-center gap-2">
            <Link
              href="/scan"
              className="h-10 px-4 rounded-full bg-[#FF5A52] text-white text-xs font-medium inline-flex items-center"
            >
              Mulai Scan
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              className={`h-10 w-10 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${isLight
                ? 'bg-white text-[#0A3D3A] border border-[#004B47]/15'
                : 'bg-[#004B47]/65 text-white backdrop-blur-md border border-white/15'
                }`}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="pointer-events-auto lg:hidden mx-5 mt-1 p-3 rounded-2xl bg-white text-[#0A3D3A] border border-[#004B47]/15 shadow-lg flex flex-col gap-1">
            {CHAIN_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-medium hover:bg-[#E8F3F1]"
              >
                {item.label}
              </Link>
            ))}
            <div className="my-1 border-t border-[#004B47]/10" />
            {MORE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] px-4 rounded-xl flex items-center text-sm font-medium text-[#0A3D3A]/80 hover:bg-[#E8F3F1] hover:text-[#0A3D3A]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>
  );
}
