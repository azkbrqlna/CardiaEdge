import React from 'react';
import { Compass, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#2A1B12] dark:bg-[#060907] text-[#B8A793] text-xs transition-colors relative z-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Kolom 1: Brand & Filosofi */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-display font-extrabold text-lg text-[#F5EFE6] tracking-tight">DETOXNET</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-md text-[#D5C6B5]">
              DetoxNet adalah teman refleksi kebiasaan digital yang membantumu memahami pola penggunaan gadget dan menyusun rencana istirahat yang nyaman tanpa rasa bersalah.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F130B] dark:bg-[#0D1410] text-[#E6D9C8] text-[11px] font-medium border border-[#4A3525] dark:border-[#1A2620]">
              <span>Platform Refleksi Diri &amp; Pemulihan Kebiasaan Digital</span>
            </div>
          </div>

          {/* Kolom 2: Fitur Utama */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#F5EFE6]">Menu Utama</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#evidence" className="hover:text-emerald-300 transition text-[#D5C6B5]">Fakta &amp; Data</a></li>
              <li><a href="#personas" className="hover:text-emerald-300 transition text-[#D5C6B5]">Empat Tipe Kebiasaan</a></li>
              <li><a href="#pillars" className="hover:text-emerald-300 transition text-[#D5C6B5]">4 Pilar Keseimbangan</a></li>
              <li><a href="#manifesto" className="hover:text-emerald-300 transition text-[#D5C6B5]">Komitmen &amp; Etika</a></li>
            </ul>
          </div>

          {/* Kolom 3: Prinsip & SDG */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#F5EFE6]">Prinsip &amp; Nilai</h4>
            <ul className="space-y-2 text-xs text-[#D5C6B5]">
              <li><span className="text-[#F5EFE6] font-medium">SDG 3:</span> Kesehatan &amp; Kesejahteraan</li>
              <li><span className="text-[#F5EFE6] font-medium">Privasi:</span> Data Tersimpan di Perangkatmu</li>
              <li><span className="text-[#F5EFE6] font-medium">Etika:</span> Bukan Alat Diagnosis Medis</li>
              <li><a href="#evidence" className="hover:text-emerald-300 transition">Data Ilmiah Terpercaya</a></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Wajib Lomba */}
        <div className="p-5 rounded-2xl bg-[#1F130B] dark:bg-[#0D1410] border border-[#4A3525] dark:border-[#1A2620] text-xs leading-relaxed flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-[#D5C6B5]">
            <strong className="text-[#F5EFE6]">Pernyataan Etika &amp; Refleksi Mandiri:</strong> DetoxNet dirancang murni sebagai sarana refleksi kebiasaan sehari-hari dan edukasi gaya hidup digital, bukan vonis medis atau pengganti konsultasi psikolog klinis. Jika Anda merasa sangat tertekan atau mengalami stres berat, kami sangat menyarankan untuk berkonsultasi dengan psikolog, konselor kampus, atau layanan kesehatan terdekat.
          </div>
        </div>

        {/* Baris Bawah */}
        <div className="mt-8 pt-6 border-t border-[#4A3525] dark:border-[#1A2620] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#B8A793]">
          <p>© 2026 Tim DetoxNet: Karya Web Application Competition Techcomfest 2027.</p>
          <div className="flex items-center gap-1.5">
            <span>Dirancang dengan perhatian untuk pelajar dan mahasiswa Indonesia</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
