import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans, Syne, Playfair_Display } from 'next/font/google';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DetoxNet — AI-Powered Digital Wellbeing & Detox Companion',
  description: 'Pahami pola kebiasaan layarmu, temukan persona digitalmu, dan rancang rencana detoks 7 hari yang realistis tanpa rasa bersalah.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${syne.variable} ${playfair.variable} ${plusJakartaSans.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] overflow-x-clip">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
