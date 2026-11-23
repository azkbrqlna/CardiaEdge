'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { WELLBEING_SOURCES } from '@/data/sources';
import { DEMO_PRESETS } from '@/data/demoPresets';
import { Compass, Sparkles, ShieldCheck, HeartPulse, ExternalLink, Activity, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const [backendStatus, setBackendStatus] = useState<string>('Memeriksa...');

  useEffect(() => {
    // Warm-up ping backend saat landing page dimuat
    apiClient.checkHealth().then((res) => {
      if (res.status === 'ok') {
        setBackendStatus(res.models_loaded ? 'Mesin AI Siap' : 'Siaga');
      } else {
        setBackendStatus('Mode Offline / Tamu');
      }
    }).catch(() => {
      setBackendStatus('Mode Offline / Tamu');
    });
  }, []);

  return (
    <div className="flex-1 flex flex-col">
      {/* Navbar Minimalis */}
      <header className="border-b border-[var(--surface-border)] bg-[var(--surface)]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-[var(--ocean)] tracking-tight">DetoxNet</span>
              <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-medium border border-teal-200">
                SDG 3: Digital Wellbeing
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-[var(--ink-muted)] px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--surface-border)]">
              <Activity className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
              <span>Status API: {backendStatus}</span>
            </div>
            <a
              href="#demo-section"
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition shadow-sm active:scale-[0.98]"
            >
              Coba Refleksi
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section (Persuade Mode) */}
      <main className="flex-1">
        <section className="py-16 md:py-24 px-4 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>Champions of the Deep — Smart Lifestyle</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-[var(--ocean)] tracking-tight max-w-3xl mx-auto leading-[1.15]">
            Kenali Ritme Layarmu, Temukan Kejernihan Pikiran.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[var(--ink-muted)] max-w-2xl mx-auto leading-relaxed">
            Mayoritas dari kita menyadari durasi layar kita tinggi, namun gawai hanya menampilkan statistik pasif.
            DetoxNet menganalisis pola kebiasaanmu secara menyeluruh dan menyusun langkah perbaikan 7 hari yang realistis—tanpa rasa bersalah.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#demo-section"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-teal-600 text-white font-semibold shadow-md hover:bg-teal-700 transition flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>Mulai Asesmen Refleksi</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#sources"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--surface-border)] font-semibold text-[var(--ink)] hover:bg-slate-50 transition"
            >
              Mengapa Ini Penting?
            </a>
          </div>

          <p className="mt-3 text-xs text-[var(--ink-muted)]">
            Tersedia Mode Tamu (Guest) — data kamu tersimpan lokal di peramban tanpa kewajiban mendaftar.
          </p>
        </section>

        {/* Preset Data Demo Section */}
        <section id="demo-section" className="py-12 px-4 max-w-5xl mx-auto border-t border-[var(--surface-border)]">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-[var(--ocean)]">Pilih Profil Refleksi Cepat</h2>
            <p className="text-sm text-[var(--ink-muted)] mt-1.5">
              Jajal analisis persona dan rencana detoks 7 hari dengan salah satu preset perilaku di bawah ini.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DEMO_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-5 flex flex-col justify-between hover:border-teal-300 transition shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                      {preset.badge}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)] font-mono">
                      {preset.data.primary_platform}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-[var(--ocean)]">{preset.name}</h3>
                  <p className="text-xs text-[var(--ink-muted)] mt-2 leading-relaxed">
                    {preset.subtitle}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[var(--surface-border)] text-xs text-slate-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Layar Harian:</span>
                      <span className="font-semibold">{preset.data.daily_screen_time_hours} jam</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Waktu Tidur:</span>
                      <span className="font-semibold">{preset.data.sleep_hours} jam</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Late-Night Scroll:</span>
                      <span className="font-semibold">Skala {preset.data.late_night_scrolling}/5</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    alert(`Preset "${preset.name}" dipilih. Di Step 2, asesmen akan langsung membuka hasil analisis persona dan simulator.`);
                  }}
                  className="mt-5 w-full py-2.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold border border-teal-200 transition text-center"
                >
                  Gunakan Preset Ini
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Section: Mengapa Ini Penting (Statistik Bersumber Ilmiah) */}
        <section id="sources" className="py-12 px-4 max-w-5xl mx-auto border-t border-[var(--surface-border)]">
          <div className="flex items-center gap-2 mb-2">
            <HeartPulse className="w-5 h-5 text-rose-500" />
            <h2 className="text-2xl font-bold text-[var(--ocean)]">Mengapa Ini Penting?</h2>
          </div>
          <p className="text-sm text-[var(--ink-muted)] mb-8 max-w-2xl">
            Tantangan digital wellbeing bukan tentang memusuhi teknologi, melainkan menjaga kendali sadar atas kualitas hidup dan waktu istirahat kita.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {WELLBEING_SOURCES.map((source) => (
              <div
                key={source.id}
                className="bg-[var(--surface)] border border-[var(--surface-border)] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-2xl font-extrabold text-teal-700 font-mono tracking-tight">
                    {source.metric}
                  </div>
                  <p className="text-xs text-[var(--ink)] mt-2 leading-relaxed">
                    {source.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--surface-border)] flex items-center justify-between">
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    {source.source_name} ({source.source_year})
                  </span>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 hover:text-teal-700"
                    aria-label={`Buka sumber ${source.source_name}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimer Keamanan & Etika */}
        <section className="py-8 px-4 max-w-5xl mx-auto">
          <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-800">Catatan Etika & Privasi:</span> DetoxNet dirancang murni sebagai alat refleksi kebiasaan digital diri dan edukasi gaya hidup sehat, bukan instrumen diagnosis psikologis klinis. Apabila kamu mengalami stres mendalam atau beban kecemasan berat, kami menganjurkan berkonsultasi dengan profesional kesehatan jiwa atau konselor kampus.
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--surface-border)] bg-[var(--surface)] py-6 text-center text-xs text-[var(--ink-muted)]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 DetoxNet — Karya Web Application Competition Techcomfest 2027.</p>
          <p className="text-[11px]">Sub-Tema 3: Smart Lifestyle & Digital Wellbeing (SDG 3)</p>
        </div>
      </footer>
    </div>
  );
}
