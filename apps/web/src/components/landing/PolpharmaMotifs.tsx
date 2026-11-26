'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/** 2x2 coral dot icon motif */
export function CoralFourDots({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-grid grid-cols-2 gap-[3px] shrink-0 ${className}`} aria-hidden="true">
      <span className="w-[4px] h-[4px] rounded-full bg-[#FF5A52]" />
      <span className="w-[4px] h-[4px] rounded-full bg-[#FF5A52]" />
      <span className="w-[4px] h-[4px] rounded-full bg-[#FF5A52]" />
      <span className="w-[4px] h-[4px] rounded-full bg-[#FF5A52]" />
    </span>
  );
}

/** Eyebrow label with 8px coral dot */
export function Eyebrow({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <span className="w-2 h-2 rounded-full bg-[#FF5A52] shrink-0" aria-hidden="true" />
      <span
        className={`font-sans text-[11px] sm:text-xs font-medium uppercase tracking-[0.1em] ${
          light ? 'text-white/85' : 'text-[#0A3D3A]'
        }`}
      >
        {children}
      </span>
    </div>
  );
}

/** Numbered badge inside outline circle+diamond motif */
export function NumberBadge({ value, dark = false }: { value: string; dark?: boolean }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center w-9 h-9 shrink-0 font-sans text-xs font-medium tabular-nums ${
        dark ? 'text-white' : 'text-[#0A3D3A]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-full border ${
          dark ? 'border-white/30' : 'border-[#004B47]/25'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-[4px] rotate-45 rounded-[3px] border ${
          dark ? 'border-[#0FA8A3]/50' : 'border-[#0FA8A3]/45'
        }`}
      />
      <span className="relative z-10">{value}</span>
    </span>
  );
}

/** Circle-inside-squircle "More" badge */
export function MoreCircleBadge({
  href,
  label = 'Selengkapnya',
  dark = false,
}: {
  href: string;
  label?: string;
  dark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 text-sm font-medium transition-colors ${
        dark ? 'text-white hover:text-[#DDEEEC]' : 'text-[#0A3D3A] hover:text-[#004B47]'
      }`}
    >
      <span>{label}</span>
      <span className="relative w-10 h-10 flex items-center justify-center">
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-[12px] border transition-colors ${
            dark
              ? 'border-white/30 group-hover:border-white/70'
              : 'border-[#004B47]/25 group-hover:border-[#004B47]/60'
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute inset-[4px] rounded-full border ${
            dark ? 'border-white/20' : 'border-[#004B47]/15'
          }`}
        />
        <ArrowRight
          className="relative z-10 w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

/** 1px Hairline divider with top-right rounded corner motif */
export function HairlineRule({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-3 border-t border-r rounded-tr-[12px] ${
        dark ? 'border-white/20' : 'border-[#004B47]/15'
      } ${className}`}
    />
  );
}

/** Word-by-word scroll-linked fill text */
export function ScrollFillText({
  text,
  progress,
  className = '',
  readColor = '#0A3D3A',
  unreadColor = 'rgba(10, 61, 58, 0.22)',
}: {
  text: string;
  progress: number;
  className?: string;
  readColor?: string;
  unreadColor?: string;
}) {
  const words = text.split(' ');
  const clamped = Math.max(0, Math.min(1, progress));
  const activeIndex = clamped * words.length;

  return (
    <span className={className}>
      {words.map((word, idx) => {
        const isRead = idx < activeIndex;
        return (
          <span
            key={`${word}-${idx}`}
            style={{
              color: isRead ? readColor : unreadColor,
              transition: 'color 180ms ease-out',
            }}
          >
            {word}
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
}
