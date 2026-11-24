import React from 'react';
import { Compass, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#B29D76] dark:border-stone-800 bg-[#C1AD88] dark:bg-[#0A0C0F] text-[var(--ink-muted)] text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Kolom 1: Brand & Filosofi */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full border border-teal-500/40 flex items-center justify-center text-teal-700 dark:text-teal-400">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-display font-extrabold text-lg text-[var(--ink)] tracking-tight">DETOXNET</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-md text-[var(--ink-muted)]">
              DetoxNet adalah teman refleksi kebiasaan digital yang membantumu memahami pola penggunaan gadget dan menyusun rencana istirahat yang nyaman tanpa rasa bersalah.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg)] text-[var(--ink)] text-[11px] font-medium border hairline-border">
              <span>Platform Refleksi Diri &amp; Pemulihan Kebiasaan Digital</span>
            </div>
          </div>

          {/* Kolom 2: Fitur Utama */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)]">Menu Utama</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#evidence" className="hover:text-[var(--primary)] transition">Fakta &amp; Data</a></li>
              <li><a href="#personas" className="hover:text-[var(--primary)] transition">Empat Tipe Kebiasaan</a></li>
              <li><a href="#pillars" className="hover:text-[var(--primary)] transition">4 Pilar Keseimbangan</a></li>
              <li><a href="#manifesto" className="hover:text-[var(--primary)] transition">Komitmen &amp; Etika</a></li>
            </ul>
          </div>

          {/* Kolom 3: Prinsip & SDG */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)]">Prinsip &amp; Nilai</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="text-[var(--ink)] font-medium">SDG 3:</span> Kesehatan &amp; Kesejahteraan</li>
              <li><span className="text-[var(--ink)] font-medium">Privasi:</span> Data Tersimpan di Perangkatmu</li>
              <li><span className="text-[var(--ink)] font-medium">Etika:</span> Bukan Alat Diagnosis Medis</li>
              <li><a href="#evidence" className="hover:text-[var(--primary)] transition">Data Ilmiah Terpercaya</a></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Wajib Lomba */}
        <div className="p-5 rounded-2xl bg-[var(--bg)] border hairline-border text-xs leading-relaxed flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-[var(--ink)]">Pernyataan Etika &amp; Refleksi Mandiri:</strong> DetoxNet dirancang murni sebagai sarana refleksi kebiasaan sehari-hari dan edukasi gaya hidup digital, bukan vonis medis atau pengganti konsultasi psikolog klinis. Jika Anda merasa sangat tertekan atau mengalami stres berat, kami sangat menyarankan untuk berkonsultasi dengan psikolog, konselor kampus, atau layanan kesehatan terdekat.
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
