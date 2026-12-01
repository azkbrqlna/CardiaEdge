'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { LandingNavbar } from './LandingNavbar';
import { CoralFourDots, Eyebrow, HairlineRule } from './PolpharmaMotifs';
import { NON_DIAGNOSTIC_DISCLAIMER } from '@/lib/constants';

interface EditorialPageShellProps {
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function EditorialPageShell({
  eyebrow,
  title,
  subtitle,
  headerRight,
  children,
}: EditorialPageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#E8F3F1] text-[#0A3D3A] overflow-x-clip">
      <LandingNavbar />

      {/* Deep Teal Editorial Header Band with Venn-Merge Circles & Glass Motif */}
      <section
        data-nav-theme="dark"
        className="relative text-white pt-32 pb-16 sm:pt-36 sm:pb-20 overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #005F5A 0%, #004B47 100%)',
        }}
      >
        {/* Venn-Merge Translucent Circles matching PolpharmaHero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 right-[6%] w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#0FA8A3]/15 border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 right-[20%] w-[260px] h-[260px] sm:w-[380px] sm:h-[380px] rounded-[42px] rotate-12 bg-white/[0.04] border border-white/10 backdrop-blur-[4px]"
        />

        <div className="relative max-w-[1680px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div className="max-w-3xl space-y-5">
              <Eyebrow light>{eyebrow}</Eyebrow>
              <h1
                className="font-editorial font-normal leading-[1.04] tracking-[-0.02em] text-white"
                style={{ fontSize: 'clamp(2.25rem, 4.6vw, 4.1rem)' }}
              >
                {title}
              </h1>
              <p className="text-sm sm:text-base text-[#DDEEEC]/85 leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            </div>
            {headerRight && <div className="shrink-0">{headerRight}</div>}
          </div>
        </div>
      </section>

      {/* Soft Mint Editorial Content Band */}
      <main data-nav-theme="light" className="flex-1 py-12 sm:py-16">
        <div className="max-w-[1680px] mx-auto px-5 sm:px-10 space-y-10">
          {children}
        </div>
      </main>

      {/* Deep Teal Editorial Footer */}
      <footer data-nav-theme="dark" className="bg-[#004B47] text-white py-12">
        <div className="max-w-[1680px] mx-auto px-5 sm:px-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-[#DDEEEC]/90">
              <CoralFourDots />
              <ShieldCheck className="w-4 h-4 text-[#0FA8A3] shrink-0" aria-hidden="true" />
              <span>{NON_DIAGNOSTIC_DISCLAIMER}</span>
            </div>
            <div className="flex items-center gap-6 text-xs font-medium text-[#DDEEEC]/80 shrink-0">
              <Link href="/" className="hover:text-white transition-colors">
                Beranda
              </Link>
              <Link href="/scan" className="hover:text-white transition-colors">
                PulseCam
              </Link>
              <Link href="/dashboard" className="hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link href="/settings" className="hover:text-white transition-colors">
                Privasi
              </Link>
            </div>
          </div>
          <HairlineRule dark />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#DDEEEC]/65">
            <span>CardiaEdge · Contactless rPPG &amp; Autonomic Stress Screening</span>
            <span>Zero-Video-Upload · Pemrosesan 100% lokal di browser</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
