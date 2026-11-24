'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { storageService } from '@/lib/storage';
import { AnalysisInput, AnalysisResult, RiskLevel } from '@/lib/types';
import { RiskBadge } from '@/components/ui/RiskBadge';
import {
  Compass,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Moon,
  Smartphone,
  Flame,
  Brain,
  HeartHandshake,
  LogOut,
  Calendar,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userMode, setUserMode] = useState<'guest' | 'authenticated'>('guest');
  const [userName, setUserName] = useState<string>('Tamu');
  const [data, setData] = useState<{
    input: AnalysisInput | null;
    result: AnalysisResult | null;
  }>({ input: null, result: null });

  useEffect(() => {
    const token = localStorage.getItem('detoxnet_auth_token');
    const guest = localStorage.getItem('detoxnet_guest_session');

    // Jika tidak ada token dan bukan guest, arahkan ke auth
    if (!token && !guest) {
      router.replace('/auth?redirect=/dashboard');
      return;
    }

    if (token) {
      setUserMode('authenticated');
      setUserName(localStorage.getItem('detoxnet_user_name') || 'Pengguna');
    } else {
      setUserMode('guest');
      setUserName('Mode Tamu');
    }

    storageService.getLatestAssessment().then((res) => {
      setData(res);
      setIsLoading(false);
    });
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('detoxnet_auth_token');
    localStorage.removeItem('detoxnet_guest_session');
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
          <span className="w-2 h-2 rounded-full bg-[#1D4A38] animate-ping" />
          <span>Memuat ringkasan kesejahteraan...</span>
        </div>
      </div>
    );
  }

  const { input, result } = data;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between selection:bg-[#1D4A38] selection:text-white transition-colors">
      {/* Top Header Dashboard */}
      <header className="border-b hairline-border bg-[var(--surface)]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-18 flex items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-full border border-[#1D4A38]/30 flex items-center justify-center text-[#1D4A38] dark:text-[#2DD4BF] group-hover:scale-105 transition-all">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-display font-extrabold text-lg tracking-tight text-[var(--ink)]">
              DETOXNET
            </span>
          </a>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-[11px] font-mono px-3 py-1 rounded-full border hairline-border bg-[var(--bg)] text-[var(--ink-muted)]">
              <span className={`w-1.5 h-1.5 rounded-full ${userMode === 'authenticated' ? 'bg-[#6A9E96]' : 'bg-amber-500'}`} />
              <span>{userName}</span>
            </div>

            <a
              href="/assessment"
              className="px-4 py-2 rounded-full bg-[#1D4A38] hover:bg-[#15382B] text-white text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Evaluasi Ulang</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-full border hairline-border hover:bg-[var(--bg)] text-[var(--ink-muted)] hover:text-rose-600 transition-colors"
              title="Keluar sesi"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        {/* Banner Mode Tamu */}
        {userMode === 'guest' && (
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between text-xs text-amber-900 dark:text-amber-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400" />
              <span>Mode Tamu: Data ini tersimpan lokal di peramban Anda dan tidak disinkronkan ke server.</span>
            </div>
            <a href="/auth?redirect=/dashboard" className="underline font-semibold hover:text-amber-950 dark:hover:text-amber-100 shrink-0 ml-4">
              Buat Akun untuk Simpan Permanen
            </a>
          </div>
        )}

        {/* Empty State: Belum Ada Evaluasi */}
        {!result ? (
          <div className="max-w-md mx-auto p-8 rounded-3xl border hairline-border bg-[var(--surface)] text-center space-y-5 my-12 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#1D4A38]/10 text-[#1D4A38] dark:text-[#2DD4BF] flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                Belum Ada Hasil Evaluasi
              </h2>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Anda belum melakukan asesmen kebiasaan digital. Selesaikan kuesioner 4 langkah untuk memetakan arketipe kebiasaan layar dan skor wellbeing Anda.
              </p>
            </div>
            <a
              href="/assessment"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D4A38] hover:bg-[#15382B] text-white font-display font-bold text-xs uppercase tracking-wider transition-all shadow-sm active:scale-95"
            >
              <span>Mulai Evaluasi Sekarang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 1. KARTU PERSONA HASIL AI UTAMA */}
            <div className="p-6 sm:p-8 rounded-3xl border hairline-border bg-[var(--surface)] shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Kolom Kiri: Persona & Ringkasan */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#1D4A38] dark:text-[#2DD4BF] font-bold">
                    Hasil Analisis Model AI
                  </span>
                  <RiskBadge level={result.risk_level} />
                </div>

                <div className="space-y-2">
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-[var(--ink)]">
                    {result.persona_name}
                  </h1>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-2xl">
                    {result.persona_summary}
                  </p>
                </div>

                {input && (
                  <div className="flex flex-wrap gap-4 pt-2 text-xs text-[var(--ink-muted)] font-mono">
                    <span>Layar: <strong className="text-[var(--ink)]">{input.daily_screen_time_hours} Jam</strong></span>
                    <span>•</span>
                    <span>Medsos: <strong className="text-[var(--ink)]">{input.social_media_hours} Jam</strong></span>
                    <span>•</span>
                    <span>Tidur: <strong className="text-[var(--ink)]">{input.sleep_hours} Jam</strong></span>
                    <span>•</span>
                    <span>Platform: <strong className="text-[var(--ink)]">{input.primary_platform}</strong></span>
                  </div>
                )}
              </div>

              {/* Kolom Kanan: Skor Wellbeing Gauge */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl border hairline-border bg-[var(--bg)] text-center space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                  Indeks Kesejahteraan Digital
                </span>
                <div className="font-display font-extrabold text-5xl sm:text-6xl text-[var(--ink)] tracking-tight">
                  {result.wellbeing_score.toFixed(1)}
                  <span className="text-xs font-normal text-[var(--ink-muted)] block">dari 100</span>
                </div>
                <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      result.wellbeing_score >= 70
                        ? 'bg-emerald-500'
                        : result.wellbeing_score >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${result.wellbeing_score}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 2. RADAR METRICS (4 PILAR KESEJAHTERAAN) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg uppercase tracking-tight text-[var(--ink)]">
                  Pilar Keseimbangan Sirkadian &amp; Atensi
                </h2>
                <span className="text-xs text-[var(--ink-muted)] font-mono">Skala 0 - 100</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl border hairline-border bg-[var(--surface)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ink)]">Kualitas Tidur</span>
                    <Moon className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="font-display font-extrabold text-3xl text-[var(--ink)]">
                    {result.radar_metrics.sleep_health} <span className="text-xs font-normal text-[var(--ink-muted)]">/ 100</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${result.radar_metrics.sleep_health}%` }} />
                  </div>
                </div>

                <div className="p-5 rounded-2xl border hairline-border bg-[var(--surface)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ink)]">Kontrol Layar</span>
                    <Smartphone className="w-4 h-4 text-[#1D4A38] dark:text-[#2DD4BF]" />
                  </div>
                  <div className="font-display font-extrabold text-3xl text-[var(--ink)]">
                    {result.radar_metrics.screen_control} <span className="text-xs font-normal text-[var(--ink-muted)]">/ 100</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                    <div className="h-full bg-[#1D4A38] dark:bg-[#2DD4BF] rounded-full" style={{ width: `${result.radar_metrics.screen_control}%` }} />
                  </div>
                </div>

                <div className="p-5 rounded-2xl border hairline-border bg-[var(--surface)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ink)]">Stabilitas Fokus</span>
                    <Brain className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="font-display font-extrabold text-3xl text-[var(--ink)]">
                    {result.radar_metrics.focus_stability} <span className="text-xs font-normal text-[var(--ink-muted)]">/ 100</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${result.radar_metrics.focus_stability}%` }} />
                  </div>
                </div>

                <div className="p-5 rounded-2xl border hairline-border bg-[var(--surface)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ink)]">Ketenangan Mental</span>
                    <HeartHandshake className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="font-display font-extrabold text-3xl text-[var(--ink)]">
                    {result.radar_metrics.mental_calm} <span className="text-xs font-normal text-[var(--ink-muted)]">/ 100</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${result.radar_metrics.mental_calm}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. PEMICU UTAMA & KARTU BANTUAN */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Top Triggers */}
              <div className="lg:col-span-7 p-6 rounded-3xl border hairline-border bg-[var(--surface)] space-y-4">
                <h3 className="font-display font-bold text-base uppercase tracking-tight text-[var(--ink)] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#C86749]" />
                  <span>Pemicu Utama Beban Digital Anda</span>
                </h3>
                <div className="space-y-2.5">
                  {result.top_triggers && result.top_triggers.length > 0 ? (
                    result.top_triggers.map((trigger, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl border hairline-border bg-[var(--bg)] flex items-start gap-3 text-xs"
                      >
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-stone-200 dark:bg-stone-800 text-[var(--ink-muted)] shrink-0 mt-0.5">
                          0{idx + 1}
                        </span>
                        <span className="text-[var(--ink)] font-medium leading-relaxed">{trigger}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[var(--ink-muted)]">Pola kebiasaan Anda relatif seimbang tanpa pemicu ekstrem.</p>
                  )}
                </div>
              </div>

              {/* Rekomendasi Langkah / Bantuan Profesional */}
              <div className="lg:col-span-5 p-6 rounded-3xl border hairline-border bg-[var(--surface)] flex flex-col justify-between space-y-6">
                {result.show_professional_help || result.risk_level === 'Severe' ? (
                  <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 space-y-2.5">
                    <div className="flex items-center gap-2 text-rose-900 dark:text-rose-300 font-bold text-xs uppercase tracking-wide">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Ajakan Pendampingan Profesional</span>
                    </div>
                    <p className="text-xs text-rose-800 dark:text-rose-300 leading-relaxed">
                      Pola interaksi Anda menunjukkan tingkat kejenuhan tinggi yang mungkin berdampak pada kualitas tidur atau kesehatan emosional. Kami menyarankan untuk berkonsultasi dengan konselor kampus atau tenaga profesional kesehatan mental terdekat.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#1D4A38] dark:text-[#2DD4BF] font-bold block">
                      Rekomendasi Pemulihan
                    </span>
                    <h4 className="font-display font-bold text-base text-[var(--ink)]">
                      Langkah Awal Penataan Ritme Layar
                    </h4>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      Gunakan rencana detoks 7 hari yang dirancang personal untuk arketipe Anda guna mengurangi beban kognitif tanpa tuntutan drastis yang memberatkan.
                    </p>
                  </div>
                )}

                <a
                  href="/assessment"
                  className="w-full py-3 rounded-full border hairline-border hover:border-[#1D4A38] bg-[var(--bg)] text-xs font-display font-bold uppercase tracking-wider text-[var(--ink)] flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#1D4A38] dark:text-[#2DD4BF]" />
                  <span>Uji Ulang dengan Skenario Baru</span>
                </a>
              </div>
            </div>

            {/* Disclaimer Etika Wajib Sesuai Rulebook & AGENTS.md */}
            <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] text-center text-xs text-[var(--ink-muted)] leading-relaxed">
              <span>{result.disclaimer || 'DetoxNet adalah alat refleksi diri dan edukasi digital, bukan alat diagnosis medis klinis.'}</span>
            </div>
          </div>
        )}
      </main>

      {/* Footer Minimalis */}
      <footer className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 text-center text-xs text-[var(--ink-muted)] border-t hairline-border">
        <span>© 2026 DetoxNet: AI-Powered Digital Wellbeing Companion. Menjaga privasi data Anda.</span>
      </footer>
    </div>
  );
}
