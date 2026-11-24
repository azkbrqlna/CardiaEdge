import React from 'react';
import { Compass, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Kolom 1: Brand & Pengantar Singkat */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#1D4A38] text-white flex items-center justify-center shadow-xs">
                <Compass className="w-4 h-4 text-sky-100" />
              </div>
              <span className="font-display font-extrabold text-lg text-[var(--ink)] tracking-tight">
                DetoxNet
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-md text-[var(--ink-muted)]">
              Membantu pelajar dan mahasiswa mengenali kebiasaan penggunaan layar, menjaga mutu tidur malam, dan menata rutinitas digital yang lebih sehat tanpa rasa bersalah.
            </p>
          </div>

          {/* Kolom 2: Navigasi Cepat */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--ink)]">
              Eksplorasi
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="/#evidence" className="hover:text-[var(--ink)] transition-colors">
                  Kenapa Ini Penting?
                </a>
              </li>
              <li>
                <a href="/#pola" className="hover:text-[var(--ink)] transition-colors">
                  4 Pola Kebiasaan Layar
                </a>
              </li>
              <li>
                <a href="/#demo" className="hover:text-[var(--ink)] transition-colors">
                  Contoh Data Pengujian
                </a>
              </li>
              <li>
                <a href="/assessment" className="hover:text-[var(--ink)] transition-colors">
                  Mulai Evaluasi Mandiri
                </a>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Prinsip & SDG */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--ink)]">
              Komitmen Kami
            </h4>
            <ul className="space-y-2">
              <li className="text-[var(--ink-muted)]">
                <strong className="text-[var(--ink)]">SDG 3:</strong> Kesehatan &amp; Kesejahteraan
              </li>
              <li className="text-[var(--ink-muted)]">
                <strong className="text-[var(--ink)]">Mode Tamu:</strong> Tersimpan Lokal Tanpa Server
              </li>
              <li className="text-[var(--ink-muted)]">
                <strong className="text-[var(--ink)]">Bebas Dark Pattern:</strong> Tanpa Streak Shaming
              </li>
            </ul>
          </div>
        </div>

        {/* Kotak Pernyataan Etika & Refleksi Mandiri (Wajib Lomba) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg)] border hairline-border flex items-start gap-3 leading-relaxed text-xs">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-[var(--ink)] font-semibold">Penting untuk Diketahui:</strong> DetoxNet dirancang murni sebagai sarana refleksi diri dan panduan gaya hidup digital, bukan pengganti pemeriksaan psikologis atau diagnosis medis klinis. Jika kamu merasa sangat cemas, tertekan, atau mengalami gangguan tidur berkepanjangan, jangan ragu untuk berkonsultasi dengan konselor kampus, psikolog, atau tenaga kesehatan profesional terdekat.
          </div>
        </div>

        {/* Hak Cipta & Catatan Bawah */}
        <div className="pt-6 border-t hairline-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <p>© 2026 DetoxNet: Karya Web Application Competition Techcomfest 2027.</p>
          <p>Dirancang dengan kepedulian untuk generasi muda Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
