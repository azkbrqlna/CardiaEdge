'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Camera,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { NON_DIAGNOSTIC_DISCLAIMER, STORAGE_KEYS } from '@/lib/constants';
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
  { href: '/recovery', label: 'Pemulihan', icon: Sparkles },
  { href: '/breathe', label: 'Studio Napas', icon: Wind },
  { href: '/settings', label: 'Privasi & Pengaturan', icon: Settings },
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
    try {
      const savedTheme = window.localStorage.getItem(STORAGE_KEYS.theme);
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else if (savedTheme === 'light') {
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // Abaikan
    }
  }, []);

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated' || !user) {
      const next = encodeURIComponent(pathname || '/dashboard');
      router.replace(`/auth?next=${next}`);
      return;
    }
    if (user.onboarding_completed === false) {
      router.replace('/onboarding');
    }
  }, [status, user, pathname, router]);

  const handleSignOut = async () => {
    await signOut();
    router.replace('/auth');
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
            <span className="relative w-8 h-8 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[9px] border border-white/40"
              />
              <span aria-hidden="true" className="w-3 h-3 rounded-full bg-[#0FA8A3]" />
            </span>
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
            className="lg:hidden p-2 rounded-lg text-white/80 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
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
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.1em] text-[#0FA8A3]">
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
          className="w-full h-10 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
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
            className="fixed inset-0 bg-black/45"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#004B47] text-white p-6 h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <div className="lg:hidden sticky top-0 z-30 h-16 px-4 bg-[#004B47] text-white flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu workspace"
            className="h-10 w-10 rounded-xl bg-white/10 inline-flex items-center justify-center cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-sans font-bold text-sm tracking-[-0.02em]">CARDIAEDGE</span>
          <Link
            href="/scan"
            className="h-9 px-3.5 rounded-full bg-[#FF5A52] text-white text-xs font-semibold inline-flex items-center"
          >
            Scan
          </Link>
        </div>

        {/* Open Editorial Page Header (tanpa kotak putih) */}
        <header className="px-6 sm:px-12 pt-8 pb-7 border-b border-[#004B47]/12">
          <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-[#004B47]/70">
                <span className="w-2 h-2 rounded-full bg-[#FF5A52]" aria-hidden="true" />
                <span>{eyebrow}</span>
              </div>
              <h1 className="font-editorial font-normal text-3xl sm:text-4xl lg:text-[42px] leading-[1.06] tracking-[-0.02em] text-[#0A3D3A]">
                {title}
              </h1>
              <p className="text-sm text-[#0A3D3A]/70 leading-relaxed">{subtitle}</p>
            </div>
            {headerRight && <div className="shrink-0">{headerRight}</div>}
          </div>
        </header>

        {/* Main Open Canvas Content */}
        <main className="flex-1 px-6 sm:px-12 py-8 sm:py-10">
          <div className="max-w-[1280px] mx-auto space-y-12">{children}</div>
        </main>

        {/* Minimal Disclaimer Footer */}
        <footer className="px-6 sm:px-12 py-5 border-t border-[#004B47]/10">
          <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#0A3D3A]/65">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0FA8A3] shrink-0" aria-hidden="true" />
              <span>{NON_DIAGNOSTIC_DISCLAIMER}</span>
            </div>
            <span className="font-mono text-[11px] shrink-0">Zero-Video-Upload · Lokal Browser</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
