import React from 'react';
import { Compass, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[var(--surface-border)] bg-[var(--surface)] text-[var(--ink-muted)] text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Kolom 1: Brand & Filosofi */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full border border-teal-500/40 flex items-center justify-center text-teal-600 dark:text-teal-400">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-display font-extrabold text-lg text-[var(--ink)] tracking-tight">DETOXNET</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-md text-[var(--ink-muted)]">
              DetoxNet adalah pendamping refleksi kesejahteraan digital berbasis AI yang memadukan analisis persona kebiasaan, simulasi dampak waktu layar, dan rencana aksi pemulihan 7 hari tanpa rasa bersalah.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-300 text-[11px] font-medium border border-stone-200 dark:border-stone-800">
              <span>Platform Refleksi Diri &amp; Pemulihan Kebiasaan Digital</span>
            </div>
          </div>

          {/* Kolom 2: Fitur Utama */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)]">Fitur Utama</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#evidence" className="hover:text-[var(--primary)] transition">Audit Ilmiah</a></li>
              <li><a href="#personas" className="hover:text-[var(--primary)] transition">Empat Arketipe Persona</a></li>
              <li><a href="#demo" className="hover:text-[var(--primary)] transition">Laboratorium Evaluasi Cepat</a></li>
              <li><a href="#manifesto" className="hover:text-[var(--primary)] transition">Prinsip &amp; Etika</a></li>
            </ul>
          </div>

          {/* Kolom 3: Prinsip & SDG */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)]">Prinsip &amp; Nilai</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="text-[var(--ink)] font-medium">SDG 3:</span> Kesehatan yang Baik &amp; Kesejahteraan</li>
              <li><span className="text-[var(--ink)] font-medium">Privasi:</span> Penyimpanan Lokal Tanpa Server</li>
              <li><span className="text-[var(--ink)] font-medium">Etika:</span> Bukan Alat Diagnosis Medis</li>
              <li><a href="#evidence" className="hover:text-[var(--primary)] transition">Data Ilmiah Terakreditasi</a></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Wajib Lomba */}
        <div className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs leading-relaxed flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-[var(--ink)]">Pernyataan Etika &amp; Refleksi Mandiri:</strong> DetoxNet dirancang murni sebagai instrumen refleksi diri dan panduan edukasi gaya hidup digital, bukan alat diagnosis psikologis klinis atau penentu kecanduan medis. Jika Anda mengalami tekanan mental berat atau kecemasan yang melumpuhkan, kami sangat menyarankan untuk menghubungi psikolog profesional, konselor kampus, atau layanan kesehatan jiwa terdekat.
          </div>
        </div>

        {/* Baris Bawah */}
        <div className="mt-8 pt-6 border-t border-[var(--hairline)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <p>© 2026 Tim DetoxNet: Karya Web Application Competition Techcomfest 2027.</p>
          <div className="flex items-center gap-1.5">
            <span>Dirancang dengan perhatian untuk pelajar dan mahasiswa Indonesia</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
