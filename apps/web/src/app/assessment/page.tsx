'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { storageService } from '@/lib/storage';
import { AnalysisInput, PrimaryPlatform } from '@/lib/types';
import { DEMO_PRESETS, DemoPreset } from '@/data/demoPresets';
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Moon,
  Smartphone,
  Bell,
  HeartPulse,
  Flame,
  Gamepad2,
  Layers,
} from 'lucide-react';

const INITIAL_INPUT: AnalysisInput = {
  daily_screen_time_hours: 7.5,
  social_media_hours: 4.0,
  sleep_hours: 6.0,
  late_night_scrolling: 3,
  fomo_score: 6,
  stress_level: 6,
  notifications_per_day: 120,
  primary_platform: 'TikTok',
};

const PLATFORMS: { id: PrimaryPlatform; label: string; desc: string }[] = [
  { id: 'TikTok', label: 'TikTok', desc: 'Video pendek algoritma rekomendasi' },
  { id: 'Instagram', label: 'Instagram', desc: 'Reels, Stories & Linimasa visual' },
  { id: 'YouTube', label: 'YouTube', desc: 'Shorts & konten video berdurasi panjang' },
  { id: 'X/Twitter', label: 'X / Twitter', desc: 'Arus informasi teks cepat & trending topik' },
  { id: 'Gaming', label: 'Gaming', desc: 'Gim daring seluler atau konsol/PC' },
];

export default function AssessmentPage() {
  const router = useRouter();
  const [isAuthChecked, setIsAuthChecked] = useState<boolean>(false);
  const [userMode, setUserMode] = useState<'guest' | 'authenticated'>('guest');
  const [userName, setUserName] = useState<string>('Tamu');

  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<AnalysisInput>(INITIAL_INPUT);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Auth Guard Sesuai Rancangan: Jika belum login dan belum guest, lempar ke /auth
  useEffect(() => {
    const token = localStorage.getItem('detoxnet_auth_token');
    const guest = localStorage.getItem('detoxnet_guest_session');

    if (!token && !guest) {
      router.replace('/auth?redirect=/assessment');
      return;
    }

    if (token) {
      setUserMode('authenticated');
      setUserName(localStorage.getItem('detoxnet_user_name') || 'Pengguna');
    } else {
      setUserMode('guest');
      setUserName('Mode Tamu');
    }

    setIsAuthChecked(true);
  }, [router]);

  // Handler auto-clamping pada screen time
  const handleDailyScreenChange = (val: number) => {
    const clampedDaily = Math.max(0, Math.min(18, val));
    setForm((prev) => ({
      ...prev,
      daily_screen_time_hours: clampedDaily,
      social_media_hours: Math.min(prev.social_media_hours, clampedDaily),
    }));
  };

  const handleSocialMediaChange = (val: number) => {
    const clampedSocial = Math.max(0, Math.min(16, val));
    setForm((prev) => ({
      ...prev,
      social_media_hours: clampedSocial,
      daily_screen_time_hours: Math.max(prev.daily_screen_time_hours, clampedSocial),
    }));
  };

  const applyPreset = (preset: DemoPreset) => {
    setForm(preset.data);
    setErrorMsg(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);

    // Validasi ketat sisi klien
    if (form.social_media_hours > form.daily_screen_time_hours) {
      setErrorMsg('Waktu media sosial tidak boleh melebihi total waktu layar harian.');
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await apiClient.analyze(form);
      await storageService.saveAssessment(form, result);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menganalisis kebiasaan.';
      setErrorMsg(msg);
      setIsSubmitting(false);
    }
  };

  if (!isAuthChecked) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
          <span className="w-2 h-2 rounded-full bg-[#1D4A38] animate-ping" />
          <span>Memverifikasi izin akses evaluasi...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between selection:bg-[#1D4A38] selection:text-white transition-colors">
      {/* Top Bar Navigasi */}
      <header className="border-b hairline-border bg-[var(--surface)]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 h-18 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full border border-[#1D4A38]/30 flex items-center justify-center text-[#1D4A38] dark:text-[#2DD4BF] group-hover:scale-105 transition-all">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-display font-extrabold text-lg tracking-tight text-[var(--ink)]">
              DETOXNET
            </span>
          </a>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-[11px] font-mono px-3 py-1 rounded-full border hairline-border bg-[var(--bg)] text-[var(--ink-muted)]">
              <span className={`w-1.5 h-1.5 rounded-full ${userMode === 'authenticated' ? 'bg-[#6A9E96]' : 'bg-amber-500'}`} />
              <span>{userName}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        {/* Banner Info Mode Tamu */}
        {userMode === 'guest' && (
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between text-xs text-amber-900 dark:text-amber-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400" />
              <span>Mode Tamu: Data evaluasi tersimpan 100% lokal di browsermu tanpa pengiriman ke database server.</span>
            </div>
            <a href="/auth?redirect=/assessment" className="underline font-semibold hover:text-amber-950 dark:hover:text-amber-100 shrink-0 ml-4">
              Daftar Akun
            </a>
          </div>
        )}

        {/* 3 Tombol Preset 'Isi Data Demo' Sesuai Rancangan Bagian 2.A.2 */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span className="font-semibold uppercase tracking-wider text-[11px] font-mono flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1D4A38] dark:text-[#2DD4BF]" />
              <span>Uji Coba Cepat (Preset Demo Juri &lt; 30 Detik)</span>
            </span>
            <span className="text-[11px]">Klik untuk isi otomatis</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="p-3 rounded-2xl border hairline-border bg-[var(--surface)] hover:border-[#1D4A38]/50 hover:shadow-xs transition-all text-left space-y-1 group active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)] group-hover:text-[#1D4A38] dark:group-hover:text-[#2DD4BF] transition-colors">
                    {preset.name}
                  </span>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg)] border hairline-border text-[var(--ink-muted)]">
                    {preset.badge}
                  </span>
                </div>
                <p className="text-[10px] text-[var(--ink-muted)] line-clamp-1 leading-normal">
                  {preset.subtitle}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Step Progress Bar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono uppercase tracking-wider text-[#1D4A38] dark:text-[#2DD4BF] font-bold">
              Langkah {step} dari 4
            </span>
            <span className="text-[var(--ink-muted)]">
              {step === 1 && 'Waktu Layar & Media Sosial'}
              {step === 2 && 'Ritme Tidur & Malam'}
              {step === 3 && 'Beban Mental & Notifikasi'}
              {step === 4 && 'Platform Utama & Konfirmasi'}
            </span>
          </div>
          <div className="h-1.5 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4A38] dark:bg-[#2DD4BF] transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Formulir Card */}
        <div className="p-6 sm:p-8 rounded-3xl border hairline-border bg-[var(--surface)] shadow-xs space-y-6">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Waktu Layar & Media Sosial */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Berapa lama Anda menatap layar setiap hari?
                </h2>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Hitung perkiraan total penggunaan gawai, laptop, dan tablet dalam 24 jam terakhir.
                </p>
              </div>

              {/* Slider Daily Screen Time */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#1D4A38] dark:text-[#2DD4BF]" />
                    <span className="text-xs font-semibold text-[var(--ink)]">Total Waktu Layar Harian</span>
                  </div>
                  <span className="font-display font-extrabold text-lg text-[var(--ink)]">
                    {form.daily_screen_time_hours.toFixed(1)} <span className="text-xs font-normal text-[var(--ink-muted)]">Jam</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="18"
                  step="0.5"
                  value={form.daily_screen_time_hours}
                  onChange={(e) => handleDailyScreenChange(parseFloat(e.target.value))}
                  className="w-full accent-[#1D4A38]"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--ink-muted)]">
                  <span>0 Jam</span>
                  <span>Rata-rata Mahasiswa: 8.5 Jam</span>
                  <span>18 Jam</span>
                </div>
              </div>

              {/* Slider Social Media */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-xs font-semibold text-[var(--ink)]">Porsi Khusus Media Sosial &amp; Hiburan</span>
                  </div>
                  <span className="font-display font-extrabold text-lg text-[var(--ink)]">
                    {form.social_media_hours.toFixed(1)} <span className="text-xs font-normal text-[var(--ink-muted)]">Jam</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="16"
                  step="0.5"
                  value={form.social_media_hours}
                  onChange={(e) => handleSocialMediaChange(parseFloat(e.target.value))}
                  className="w-full accent-[#1D4A38]"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--ink-muted)]">
                  <span>0 Jam</span>
                  <span>Maksimal: {form.daily_screen_time_hours.toFixed(1)} Jam (Terkunci)</span>
                  <span>16 Jam</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Tidur & Gulir Larut Malam */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Bagaimana pola istirahat dan malam Anda?
                </h2>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Paparan spektrum cahaya layar sebelum tidur berpengaruh langsung terhadap sekresi melatonin alami.
                </p>
              </div>

              {/* Slider Sleep Hours */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#1D4A38] dark:text-[#2DD4BF]" />
                    <span className="text-xs font-semibold text-[var(--ink)]">Durasi Tidur Malam Rata-rata</span>
                  </div>
                  <span className="font-display font-extrabold text-lg text-[var(--ink)]">
                    {form.sleep_hours.toFixed(1)} <span className="text-xs font-normal text-[var(--ink-muted)]">Jam</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="12"
                  step="0.5"
                  value={form.sleep_hours}
                  onChange={(e) => setForm({ ...form, sleep_hours: parseFloat(e.target.value) })}
                  className="w-full accent-[#1D4A38]"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--ink-muted)]">
                  <span>2 Jam (Kritis)</span>
                  <span>Rekomendasi Medis: 7 - 9 Jam</span>
                  <span>12 Jam</span>
                </div>
              </div>

              {/* Intensitas Late Night Scrolling (0 - 5) */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    Seberapa sering scrolling ponsel di tempat tidur dalam kegelapan?
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-1">
                  {[
                    { val: 0, label: 'Tidak Pernah' },
                    { val: 1, label: 'Jarang' },
                    { val: 2, label: 'Kadang' },
                    { val: 3, label: 'Cukup Sering' },
                    { val: 4, label: 'Hampir Selalu' },
                    { val: 5, label: 'Tiap Malam' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setForm({ ...form, late_night_scrolling: item.val })}
                      className={`py-3 px-2 rounded-xl text-center border transition-all text-xs ${
                        form.late_night_scrolling === item.val
                          ? 'border-[#1D4A38] bg-[#1D4A38] text-white font-bold shadow-xs'
                          : 'border-stone-200 dark:border-stone-800 bg-[var(--surface)] text-[var(--ink)] hover:border-stone-300'
                      }`}
                    >
                      <div className="font-mono text-sm">{item.val}</div>
                      <div className="text-[10px] truncate">{item.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Beban Mental & Notifikasi */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Stres, atensi, dan frekuensi notifikasi
                </h2>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Beban kognitif kumulatif sering kali dipicu oleh atensi mikro yang terfragmentasi.
                </p>
              </div>

              {/* FOMO Score */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-[var(--ink)] block">
                      Tingkat Dorongan Memeriksa Pesan / FOMO (1 - 10)
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)] block">
                      Khawatir tertinggal percakapan atau info terkini di linimasa.
                    </span>
                  </div>
                  <span className="font-display font-extrabold text-xl text-[var(--ink)]">
                    {form.fomo_score} <span className="text-xs font-normal text-[var(--ink-muted)]">/ 10</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={form.fomo_score}
                  onChange={(e) => setForm({ ...form, fomo_score: parseInt(e.target.value) })}
                  className="w-full accent-[#1D4A38]"
                />
              </div>

              {/* Stress Level */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-[var(--ink)] block">
                      Tingkat Stres &amp; Kelelahan Mental Umum (1 - 10)
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)] block">
                      Perasaan penat, sulit fokus, atau kewalahan beban harian.
                    </span>
                  </div>
                  <span className="font-display font-extrabold text-xl text-[var(--ink)]">
                    {form.stress_level} <span className="text-xs font-normal text-[var(--ink-muted)]">/ 10</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={form.stress_level}
                  onChange={(e) => setForm({ ...form, stress_level: parseInt(e.target.value) })}
                  className="w-full accent-[#1D4A38]"
                />
              </div>

              {/* Notifications Per Day */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-orange-500" />
                    <span className="text-xs font-semibold text-[var(--ink)]">Perkiraan Notifikasi per Hari</span>
                  </div>
                  <span className="font-display font-extrabold text-lg text-[var(--ink)]">
                    {form.notifications_per_day} <span className="text-xs font-normal text-[var(--ink-muted)]">denting</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="300"
                  step="10"
                  value={form.notifications_per_day}
                  onChange={(e) => setForm({ ...form, notifications_per_day: parseInt(e.target.value) })}
                  className="w-full accent-[#1D4A38]"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Platform Utama & Ringkasan */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl uppercase tracking-tight text-[var(--ink)]">
                  Platform digital yang paling banyak menyita waktu Anda?
                </h2>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Pilih platform utama untuk memandu rekomendasi alternatif aktivitas detoks yang relevan.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PLATFORMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setForm({ ...form, primary_platform: item.id })}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                      form.primary_platform === item.id
                        ? 'border-[#1D4A38] bg-[#1D4A38]/10 dark:bg-[#1D4A38]/20 ring-1 ring-[#1D4A38]'
                        : 'hairline-border bg-[var(--bg)] hover:border-[#1D4A38]/40'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      form.primary_platform === item.id ? 'bg-[#1D4A38] text-white' : 'bg-stone-200 dark:bg-stone-800 text-[var(--ink)]'
                    }`}>
                      {item.id === 'Gaming' ? <Gamepad2 className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[var(--ink)]">{item.label}</div>
                      <div className="text-[11px] text-[var(--ink-muted)]">{item.desc}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Ringkasan Parameter */}
              <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                  Ringkasan Parameter Sebelum Analisis
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--surface)] border hairline-border">
                    <span className="text-[10px] text-[var(--ink-muted)] block">Waktu Layar</span>
                    <span className="font-bold text-[var(--ink)]">{form.daily_screen_time_hours} Jam / hari</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface)] border hairline-border">
                    <span className="text-[10px] text-[var(--ink-muted)] block">Tidur Malam</span>
                    <span className="font-bold text-[var(--ink)]">{form.sleep_hours} Jam</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface)] border hairline-border">
                    <span className="text-[10px] text-[var(--ink-muted)] block">Scroll Malam</span>
                    <span className="font-bold text-[var(--ink)]">Skala {form.late_night_scrolling} / 5</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface)] border hairline-border">
                    <span className="text-[10px] text-[var(--ink-muted)] block">Platform Inti</span>
                    <span className="font-bold text-[var(--ink)]">{form.primary_platform}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigasi Langkah (Kembali & Lanjut) */}
          <div className="pt-4 border-t hairline-border flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-5 py-2.5 rounded-full border hairline-border hover:bg-[var(--bg)] text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5 transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-7 py-2.5 rounded-full bg-[#1D4A38] hover:bg-[#15382B] text-white text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-xs active:scale-95"
              >
                <span>Langkah Selanjutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="px-8 py-3 rounded-full bg-[#1D4A38] hover:bg-[#15382B] disabled:opacity-50 text-white text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md active:scale-95"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Menganalisis Pola AI...</span>
                  </>
                ) : (
                  <>
                    <span>Mulai Analisis Kebiasaan Saya</span>
                    <Sparkles className="w-4 h-4 text-sky-200" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Footer Minimalis */}
      <footer className="max-w-4xl mx-auto w-full px-4 sm:px-8 py-6 text-center text-xs text-[var(--ink-muted)] border-t hairline-border">
        <span>DetoxNet adalah alat refleksi diri dan pendamping digital, bukan pengganti diagnosis medis formal.</span>
      </footer>
    </div>
  );
}
