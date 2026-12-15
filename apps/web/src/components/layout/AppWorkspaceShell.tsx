'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Camera,
  Cpu,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Wind,
  X,
} from 'lucide-react';
import { NON_DIAGNOSTIC_DISCLAIMER } from '@/lib/constants';
import { syncDarkTheme } from '@/lib/theme';
import { useSession } from '@/lib/useSession';

interface AppWorkspaceShellProps {
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/scan', label: 'PulseCam Scan', icon: Camera },
  { href: '/insights', label: 'Wawasan & Sains', icon: Cpu },
  { href: '/recovery', label: 'Pemulihan', icon: HeartPulse },
  { href: '/breathe', label: 'Studio Napas', icon: Wind },
  { href: '/settings', label: 'Privasi & Pengaturan', icon: Settings },
] as const;

const MOBILE_BOTTOM_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/scan', label: 'Scan', icon: Camera },
  { href: '/recovery', label: 'Pulih', icon: HeartPulse },
  { href: '/breathe', label: 'Napas', icon: Wind },
] as const;

export function AppWorkspaceShell({
  eyebrow,
  title,
  subtitle,
  headerRight,
  children,
}: AppWorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { status, user, signOut } = useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    syncDarkTheme();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'authenticated' && user?.onboarding_completed === false) {
      router.replace('/onboarding');
    }
  }, [status, user, router]);

  const handleSignOut = async () => {
    await signOut();
  };

  // Loading / Redirecting Skeleton (matching workspace layout shape)
  if (status === 'loading' || status !== 'authenticated' || !user || user.onboarding_completed === false) {
    return (
      <div className="min-h-screen flex bg-[#F4F8F7] text-[#0A3D3A]">
        <aside className="hidden lg:flex w-64 shrink-0 bg-[#004B47] p-6 flex-col gap-6">
          <div className="h-8 w-36 rounded-lg bg-white/10 animate-pulse" />
          <div className="space-y-2.5 pt-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-11 rounded-xl bg-white/10 animate-pulse" />
            ))}
          </div>
        </aside>
        <div className="flex-1 p-6 sm:p-10 space-y-6">
          <div className="h-10 w-64 rounded-xl bg-[#004B47]/10 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-white border border-[#004B47]/10 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-8">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3 text-white">
            <Image
              src="/logo-mark.png"
              alt=""
              width={527}
              height={408}
              priority
              className="h-6 w-auto shrink-0 brightness-0 invert"
            />
            <div>
              <span className="font-sans font-bold text-sm tracking-[-0.02em] block leading-none">
                CARDIAEDGE
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#DDEEEC]/65">
                Workspace
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup navigasi"
            className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl text-white/85 hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Navigasi Workspace" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`h-11 px-3.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors ${
                  active
                    ? 'bg-white text-[#004B47] font-semibold'
                    : 'text-[#DDEEEC]/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#0FA8A3]' : 'text-[#DDEEEC]/70'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Active Calibration Badge */}
        {user.profile && (
          <div className="p-3.5 rounded-xl bg-white/[0.07] border border-white/10 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.1em] text-[#5EEAD4]">
              <Activity className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kalibrasi Aktif</span>
            </div>
            <p className="text-xs text-[#DDEEEC]/90 leading-snug">
              Fokus: <strong className="text-white">{user.profile.primary_goal}</strong>
            </p>
            <p className="text-[11px] font-mono text-[#DDEEEC]/65 tabular-nums">
              Tidur {user.profile.baseline_sleep_hours}j · Kafein {user.profile.baseline_caffeine_cups}c
            </p>
          </div>
        )}
      </div>

      {/* User Footer */}
      <div className="pt-5 border-t border-white/15 space-y-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white truncate">{user.full_name}</div>
          <div className="text-xs text-[#DDEEEC]/65 truncate">{user.email}</div>
        </div>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="workspace-shell min-h-screen flex bg-[#F4F8F7] text-[#0A3D3A] transition-colors duration-300">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#004B47] text-white p-6 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#004B47] text-white p-5 sm:p-6 h-full overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Mobile Top Bar */}
        <div className="lg:hidden sticky top-0 z-30 h-14 px-3.5 bg-[#004B47] dark:bg-[#091817] text-white flex items-center justify-between gap-2 border-b border-white/10 print:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu navigasi workspace"
            className="min-h-[44px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer active:scale-[0.98]"
          >
            <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Menu</span>
          </button>
          <Link href="/" className="inline-flex items-center gap-2 min-w-0">
            <Image
              src="/logo-mark.png"
              alt=""
              width={527}
              height={408}
              className="h-5 w-auto shrink-0 brightness-0 invert"
            />
            <span className="font-sans font-bold text-xs sm:text-sm tracking-[-0.02em] truncate">
              CARDIAEDGE
            </span>
          </Link>
          <Link
            href="/scan"
            className="min-h-[44px] px-3.5 rounded-full bg-[#C9382E] text-white text-xs font-semibold inline-flex items-center shrink-0 active:scale-[0.98]"
          >
            Scan
          </Link>
        </div>

        {/* Open Editorial Page Header (tanpa kotak putih) */}
        <header className="px-4 sm:px-8 lg:px-12 pt-5 pb-5 sm:pt-8 sm:pb-7 border-b border-[#004B47]/12">
          <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-4 sm:gap-5">
            <div className="space-y-1.5 sm:space-y-2 max-w-2xl min-w-0">
              <div className="inline-flex items-center text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-[#004B47]/70">
                <span>{eyebrow}</span>
              </div>
              <h1 className="font-editorial font-normal text-2xl sm:text-4xl lg:text-[42px] leading-[1.08] sm:leading-[1.06] tracking-[-0.02em] text-[#0A3D3A]">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-[#0A3D3A]/70 leading-relaxed">{subtitle}</p>
            </div>
            {headerRight && <div className="w-full md:w-auto md:shrink-0">{headerRight}</div>}
          </div>
        </header>

        {/* Main Open Canvas Content */}
        <main className="flex-1 px-4 sm:px-8 lg:px-12 py-6 sm:py-8 lg:py-10">
          <div className="max-w-[1280px] mx-auto space-y-8 sm:space-y-12">{children}</div>
        </main>

        {/* Minimal Disclaimer Footer (reserves space above mobile bottom nav) */}
        <footer className="px-4 sm:px-8 lg:px-12 pt-5 pb-24 lg:pb-5 border-t border-[#004B47]/10">
          <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#0A3D3A]/65">
            <div className="flex items-start sm:items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0FA8A3] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span>{NON_DIAGNOSTIC_DISCLAIMER}</span>
            </div>
            <span className="font-mono text-[11px] shrink-0">Zero-Video-Upload · Lokal Browser</span>
          </div>
        </footer>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#13171D]/95 backdrop-blur-md border-t border-[#004B47]/12 dark:border-white/10 px-1.5 pt-1 pb-[calc(0.35rem+env(safe-area-inset-bottom))] print:hidden"
        >
          <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
            {MOBILE_BOTTOM_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors active:scale-[0.96] ${
                    active
                      ? 'text-[#004B47] dark:text-[#5EEAD4] bg-[#0FA8A3]/12 dark:bg-[#5EEAD4]/12 font-semibold'
                      : 'text-[#0A3D3A]/70 dark:text-[#A1A1AA]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="leading-none">{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menu lainnya (Wawasan, Pengaturan, Keluar)"
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer active:scale-[0.96] ${
                pathname === '/insights' || pathname === '/settings'
                  ? 'text-[#004B47] dark:text-[#5EEAD4] bg-[#0FA8A3]/12 dark:bg-[#5EEAD4]/12 font-semibold'
                  : 'text-[#0A3D3A]/70 dark:text-[#A1A1AA]'
              }`}
            >
              <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="leading-none">Lainnya</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
