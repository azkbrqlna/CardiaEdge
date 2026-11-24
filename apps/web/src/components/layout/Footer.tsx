import React from 'react';
import { Compass, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[var(--surface-border)] bg-[var(--surface)] text-[var(--ink-muted)] text-xs transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Kolom 1: Brand & Filosofi */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base text-[var(--ocean)] tracking-tight">DetoxNet</span>
            </div>
            <p className="text-xs leading-relaxed max-w-md">
              DetoxNet adalah pendamping digital wellbeing berbasis AI yang memadukan analisis persona kebiasaan, simulasi dampak waktu layar, dan rencana aksi pemulihan 7 hari tanpa rasa bersalah.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 text-[11px] font-semibold border border-teal-200 dark:border-teal-800">
              <span>Champions of the Deep — Techcomfest 2027</span>
            </div>
          </div>

          {/* Kolom 2: Fitur Utama */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--ocean)]">Fitur Utama</h4>
            <ul className="space-y-1.5 text-xs">
              <li><a href="#demo" className="hover:text-[var(--primary)] transition">Asesmen 4 Langkah</a></li>
              <li><a href="#personas" className="hover:text-[var(--primary)] transition">AI Persona Digital</a></li>
              <li><a href="#how-it-works" className="hover:text-[var(--primary)] transition">What-If Simulator</a></li>
              <li><a href="#how-it-works" className="hover:text-[var(--primary)] transition">AI Detox Coach 7 Hari</a></li>
            </ul>
          </div>

          {/* Kolom 3: Prinsip & SDG */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--ocean)]">Prinsip & Nilai</h4>
            <ul className="space-y-1.5 text-xs">
              <li><span className="text-[var(--ink)]">SDG 3:</span> Good Health and Well-being</li>
              <li><span className="text-[var(--ink)]">Privasi:</span> Zero-Server Storage (Mode Guest)</li>
              <li><span className="text-[var(--ink)]">Etika:</span> Bukan Diagnosis Medis</li>
              <li><a href="#sources" className="hover:text-[var(--primary)] transition">Sumber Data Ilmiah</a></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Wajib Lomba */}
        <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-[11px] leading-relaxed flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div>
            <strong className="text-[var(--ink)]">Pernyataan Etika & Refleksi Mandiri:</strong> DetoxNet dirancang sebagai instrumen refleksi diri dan panduan edukasi gaya hidup digital, <em>bukan</em> alat diagnosis psikologis klinis atau kecanduan medis. Jika Anda mengalami tekanan mental berat atau kecemasan yang melumpuhkan, kami sangat menyarankan untuk menghubungi konselor profesional atau layanan kesehatan jiwa setempat.
          </div>
        </div>

        {/* Baris Bawah */}
        <div className="mt-8 pt-6 border-t border-[var(--surface-border)] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <p>© 2026 Tim DetoxNet — Karya Web Application Competition Techcomfest 2027.</p>
          <div className="flex items-center gap-1 text-[var(--ink-muted)]">
            <span>Dirancang dengan</span>
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            <span>untuk Mahasiswa & Pelajar Indonesia</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
