'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  Compass,
  HeartPulse,
  Loader2,
  Moon,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Eyebrow, HairlineRule } from '@/components/landing/PolpharmaMotifs';
import { ACTIVITY_CONTEXTS, INPUT_RANGES } from '@/lib/constants';
import { syncDarkTheme } from '@/lib/theme';
import type {
  ActivityContext,
  AgeGroup,
  ExerciseFrequency,
  PrimaryGoal,
} from '@/lib/types';
import { useRequireAuth } from '@/lib/useSession';

const AGE_GROUPS: readonly { value: AgeGroup; label: string; baselineHrv: string; bpmRange: string }[] = [
  { value: '18-24', label: '18 – 24 tahun', baselineHrv: '45–75 ms', bpmRange: '60–82 BPM' },
  { value: '25-34', label: '25 – 34 tahun', baselineHrv: '38–65 ms', bpmRange: '58–80 BPM' },
  { value: '35-44', label: '35 – 44 tahun', baselineHrv: '30–55 ms', bpmRange: '60–82 BPM' },
  { value: '45+', label: '45 tahun ke atas', baselineHrv: '24–48 ms', bpmRange: '60–85 BPM' },
];

const EXERCISE_OPTIONS: readonly { value: ExerciseFrequency; desc: string; level: number }[] = [
  { value: 'Jarang', desc: 'Aktivitas ringan / duduk dominan', level: 1 },
  { value: '1-2x/minggu', desc: 'Olahraga santai akhir pekan', level: 2 },
  { value: '3-4x/minggu', desc: 'Latihan rutin kebugaran', level: 3 },
  { value: '5+x/minggu', desc: 'Intensitas tinggi / atletik', level: 4 },
];

const GOAL_OPTIONS: readonly { value: PrimaryGoal; desc: string }[] = [
  { value: 'Kelola Stres', desc: 'Deteksi dini beban simpatetik & regulasi napas cepat' },
  { value: 'Perbaiki Tidur', desc: 'Pantau kesiapan pemulihan malam & ritme sirkadian' },
  { value: 'Fokus Kerja/Kuliah', desc: 'Jaga kestabilan otonom di tengah tenggat waktu' },
  { value: 'Kebugaran Jantung', desc: 'Lacak tren resting BPM & tonus vagal mingguan' },
];

const TOTAL_STEPS = 6;

export default function OnboardingPage() {
  const router = useRouter();
  const { status, user, refresh } = useRequireAuth();

  const [step, setStep] = useState(0);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('18-24');
  const [sleepHours, setSleepHours] = useState<number>(7);
  const [caffeineCups, setCaffeineCups] = useState<number>(1);
  const [activityContext, setActivityContext] = useState<ActivityContext>('Kerja/Belajar');
  const [exerciseFreq, setExerciseFreq] = useState<ExerciseFrequency>('1-2x/minggu');
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal>('Kelola Stres');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    syncDarkTheme();
  }, []);

  useEffect(() => {
    if (status === 'authenticated' && user?.onboarding_completed) {
      router.replace('/dashboard');
    }
  }, [status, user, router]);

  const handleSubmit = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/data/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age_group: ageGroup,
          baseline_sleep_hours: sleepHours,
          baseline_caffeine_cups: caffeineCups,
          default_activity_context: activityContext,
          exercise_frequency: exerciseFreq,
          primary_goal: primaryGoal,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || 'Gagal menyimpan profil kalibrasi.');
      }
      await refresh();
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.');
      setSubmitting(false);
    }
  };

  if (status === 'loading' || status !== 'authenticated' || !user || user.onboarding_completed) {
    return (
      <div className="workspace-shell h-screen h-dvh w-full flex items-center justify-center bg-[#E8F3F1] text-[#0A3D3A] gap-2 text-xs font-mono">
        <Loader2 className="w-4 h-4 animate-spin text-[#0FA8A3]" />
        <span>Memuat kalibrasi profil...</span>
      </div>
    );
  }

  const activeAgeMeta = AGE_GROUPS.find((a) => a.value === ageGroup) ?? AGE_GROUPS[0];
  const activeExerciseMeta =
    EXERCISE_OPTIONS.find((e) => e.value === exerciseFreq) ?? EXERCISE_OPTIONS[1];
  const sleepPct = Math.round(((sleepHours - 2) / 10) * 100);
  const sleepRadius = 56;
  const sleepCirc = 2 * Math.PI * sleepRadius;

  return (
    <div className="workspace-shell h-screen h-dvh w-full overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-[#E8F3F1] text-[#0A3D3A] transition-colors duration-300">
      {/* Left Column: Dynamic Animated Visual Stage (fixed, no scroll) */}
      <aside className="hidden lg:flex lg:col-span-5 relative bg-[#004B47] text-white p-10 lg:p-12 flex-col justify-between overflow-hidden h-full">
        <div aria-hidden="true" className="absolute inset-0">
          <Image
            src="/hero/rppg-optics.jpg"
            alt=""
            fill
            quality={90}
            sizes="45vw"
            className="object-cover object-center opacity-30"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 95, 90, 0.78) 0%, rgba(0, 75, 71, 0.94) 65%, rgba(0, 54, 51, 0.98) 100%)',
            }}
          />
        </div>

        {/* Top Brand + Step Counter */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5 text-white">
            <span className="relative w-8 h-8 flex items-center justify-center">
              <span aria-hidden="true" className="absolute inset-0 rounded-[9px] border border-white/45" />
              <span aria-hidden="true" className="w-3 h-3 rounded-full bg-[#0FA8A3]" />
            </span>
            <span className="font-sans font-bold text-sm tracking-[-0.02em]">CARDIAEDGE</span>
          </div>
          <span className="font-mono text-xs tabular-nums px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#DDEEEC]">
            0{step + 1} / 0{TOTAL_STEPS}
          </span>
        </div>

        {/* Center Bespoke Animated Visualizer per Step */}
        <div
          key={`visual-${step}`}
          className="relative z-10 my-auto flex flex-col items-center text-center space-y-6 animate-[editorialReveal_450ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          {step === 0 && (
            <>
              <div className="relative w-44 h-44 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#0FA8A3]/35 animate-[pulseHalo_2.4s_ease-in-out_infinite]" />
                <div className="absolute inset-5 rounded-full border border-white/20 animate-[pulseHalo_2.4s_ease-in-out_400ms_infinite]" />
                <div className="w-24 h-24 rounded-full bg-[#0FA8A3]/20 border border-[#0FA8A3] flex flex-col items-center justify-center">
                  <HeartPulse className="w-7 h-7 text-[#0FA8A3] mb-1" aria-hidden="true" />
                  <span className="font-mono text-sm font-bold tabular-nums">{ageGroup}</span>
                </div>
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Referensi Usia</Eyebrow>
                <p className="font-editorial text-2xl text-white">
                  Baseline RMSSD {activeAgeMeta.baselineHrv}
                </p>
                <p className="text-xs text-[#DDEEEC]/75">
                  Rentang denyut istirahat acuan: {activeAgeMeta.bpmRange}
                </p>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                  <circle
                    cx="70"
                    cy="70"
                    r={sleepRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={sleepRadius}
                    fill="none"
                    stroke={sleepHours >= 7 ? '#0FA8A3' : '#FF5A52'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={sleepCirc}
                    strokeDashoffset={sleepCirc * (1 - sleepPct / 100)}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Moon className="w-5 h-5 text-[#DDEEEC] mb-1" aria-hidden="true" />
                  <span className="font-mono text-2xl font-bold tabular-nums">{sleepHours}j</span>
                </div>
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Pemulihan Sirkadian</Eyebrow>
                <p className="font-editorial text-2xl text-white">
                  {sleepHours >= 7
                    ? 'Durasi tidur mendukung vagal tone'
                    : 'Kurang tidur memicu beban simpatetik'}
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="h-36 flex items-end justify-center gap-2.5 px-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => {
                  const active = bar <= caffeineCups;
                  const heightPx = 28 + bar * 11;
                  return (
                    <div
                      key={bar}
                      style={{ height: `${heightPx}px` }}
                      className={`w-4 rounded-full transition-all duration-300 ${
                        active
                          ? bar >= 4
                            ? 'bg-[#FF5A52]'
                            : 'bg-[#0FA8A3]'
                          : 'bg-white/15'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Stimulasi Kafein</Eyebrow>
                <p className="font-editorial text-2xl text-white inline-flex items-center gap-2 justify-center">
                  <Coffee className="w-5 h-5 text-[#0FA8A3]" aria-hidden="true" />
                  <span>{caffeineCups} cangkir / hari</span>
                </p>
                <p className="text-xs text-[#DDEEEC]/75">
                  {caffeineCups <= 2
                    ? 'Asupan moderat, minim gangguan variabilitas detak.'
                    : 'Asupan tinggi dapat menaikkan BPM istirahat sementara.'}
                </p>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="relative w-44 h-44 flex items-center justify-center">
                <div className="absolute inset-2 rounded-[32px] rotate-12 border border-white/15 animate-[pulseHalo_2.2s_ease-in-out_infinite]" />
                <div className="w-28 h-28 rounded-[28px] bg-[#0FA8A3]/20 border border-[#0FA8A3] flex flex-col items-center justify-center px-3">
                  <Activity className="w-8 h-8 text-[#0FA8A3] mb-1.5" aria-hidden="true" />
                  <span className="text-[11px] font-mono text-white font-semibold">
                    {activityContext}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Konteks Scan Otomatis</Eyebrow>
                <p className="font-editorial text-2xl text-white">
                  Prefill konteks saat membuka PulseCam
                </p>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="relative w-44 h-44 flex items-center justify-center">
                {[1, 2, 3, 4].map((ring) => {
                  const active = ring <= activeExerciseMeta.level;
                  const size = 56 + ring * 28;
                  return (
                    <div
                      key={ring}
                      style={{ width: `${size}px`, height: `${size}px` }}
                      className={`absolute rounded-full border transition-all duration-500 ${
                        active
                          ? 'border-[#0FA8A3] bg-[#0FA8A3]/[0.06]'
                          : 'border-white/12'
                      }`}
                    />
                  );
                })}
                <Zap className="relative z-10 w-8 h-8 text-[#0FA8A3]" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Adaptasi Kardiovaskular</Eyebrow>
                <p className="font-editorial text-2xl text-white">{exerciseFreq}</p>
                <p className="text-xs text-[#DDEEEC]/75">{activeExerciseMeta.desc}</p>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="relative w-44 h-44 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#0FA8A3]/40 animate-[pulseHalo_2.5s_ease-in-out_infinite]" />
                <div className="w-28 h-28 rounded-full bg-[#FF5A52]/20 border border-[#FF5A52] flex flex-col items-center justify-center p-3">
                  <Compass className="w-8 h-8 text-[#FF5A52] mb-1" aria-hidden="true" />
                  <span className="text-[10px] font-mono uppercase tracking-wider text-white">
                    Target Aktif
                  </span>
                </div>
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Fokus Utama</Eyebrow>
                <p className="font-editorial text-2xl text-white">{primaryGoal}</p>
                <p className="text-xs text-[#DDEEEC]/75">
                  Protokol pemulihan &amp; kalibrasi awal siap disimpan untuk {user.full_name}.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Bottom Progress Note */}
        <div className="relative z-10 space-y-3">
          <HairlineRule dark />
          <p className="text-[11px] text-[#DDEEEC]/70">
            Pertanyaan ini hanya ditanyakan satu kali saat pendaftaran dan dipakai untuk kalibrasi
            scan rPPG.
          </p>
        </div>
      </aside>

      {/* Right Column: Soft Mint Canvas (NO white card, NO outer scroll) */}
      <main className="lg:col-span-7 h-full overflow-y-auto px-6 sm:px-10 lg:px-16 py-6 sm:py-8 flex flex-col justify-between">
        {/* Top Progress Bar */}
        <div className="w-full max-w-lg mx-auto space-y-2 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#004B47]/70">
            <span>Kalibrasi Profil · {user.full_name}</span>
            <span className="tabular-nums font-semibold text-[#004B47]">
              Langkah {step + 1} dari {TOTAL_STEPS}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#D5E7E4] overflow-hidden">
            <div
              className="h-full bg-[#0FA8A3] rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>

        {/* Active Step Content (dedicated screen per question) */}
        <div
          key={`step-${step}`}
          className="w-full max-w-lg mx-auto my-auto py-6 space-y-7 animate-[editorialReveal_450ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-[#FF5A52]/10 border border-[#FF5A52]/30 text-xs text-[#991B1B] font-medium"
            >
              {errorMsg}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Eyebrow>Langkah 01</Eyebrow>
                <h1 className="font-editorial font-normal text-3xl sm:text-4xl leading-[1.08] text-[#0A3D3A]">
                  Berapa rentang usiamu saat ini?
                </h1>
                <p className="text-sm text-[#0A3D3A]/70 leading-relaxed">
                  Variabilitas detak jantung (HRV) alami bergantung pada usia. Ini membantu
                  menyesuaikan skala pembacaan scanmu.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {AGE_GROUPS.map((item) => {
                  const selected = ageGroup === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setAgeGroup(item.value)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47]'
                          : 'bg-white/85 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{item.label}</div>
                        <div
                          className={`text-xs font-mono mt-0.5 ${
                            selected ? 'text-[#DDEEEC]/80' : 'text-[#0A3D3A]/60'
                          }`}
                        >
                          HRV {item.baselineHrv}
                        </div>
                      </div>
                      {selected && <Check className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Eyebrow>Langkah 02</Eyebrow>
                <h1 className="font-editorial font-normal text-3xl sm:text-4xl leading-[1.08] text-[#0A3D3A]">
                  Rata-rata durasi tidurmu per malam?
                </h1>
                <p className="text-sm text-[#0A3D3A]/70 leading-relaxed">
                  Akan digunakan sebagai nilai dasar konteks tidur setiap kali kamu membuka PulseCam.
                </p>
              </div>
              <div className="space-y-5 pt-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/65">
                    Durasi Tidur
                  </span>
                  <span className="font-mono text-4xl font-bold tabular-nums text-[#004B47]">
                    {sleepHours} <span className="text-base font-normal text-[#0A3D3A]/65">jam</span>
                  </span>
                </div>
                <input
                  id="ob-sleep"
                  type="range"
                  aria-label="Rata-rata durasi tidur"
                  min={INPUT_RANGES.sleep_hours.min}
                  max={INPUT_RANGES.sleep_hours.max}
                  step={INPUT_RANGES.sleep_hours.step}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full accent-[#0FA8A3]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#0A3D3A]/60">
                  <span>2 jam</span>
                  <span>7–8 jam (ideal)</span>
                  <span>12 jam</span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Eyebrow>Langkah 03</Eyebrow>
                <h1 className="font-editorial font-normal text-3xl sm:text-4xl leading-[1.08] text-[#0A3D3A]">
                  Seberapa sering konsumsi kafein harianmu?
                </h1>
                <p className="text-sm text-[#0A3D3A]/70 leading-relaxed">
                  Kopi, teh pekat, atau minuman energi memengaruhi denyut istirahat dan rasio LF/HF.
                </p>
              </div>
              <div className="space-y-5 pt-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/65">
                    Asupan Kafein
                  </span>
                  <span className="font-mono text-4xl font-bold tabular-nums text-[#004B47]">
                    {caffeineCups}{' '}
                    <span className="text-base font-normal text-[#0A3D3A]/65">cangkir</span>
                  </span>
                </div>
                <input
                  id="ob-caffeine"
                  type="range"
                  aria-label="Asupan kafein harian"
                  min={INPUT_RANGES.caffeine_cups.min}
                  max={INPUT_RANGES.caffeine_cups.max}
                  step={INPUT_RANGES.caffeine_cups.step}
                  value={caffeineCups}
                  onChange={(e) => setCaffeineCups(Number(e.target.value))}
                  className="w-full accent-[#0FA8A3]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#0A3D3A]/60">
                  <span>0 cangkir</span>
                  <span>2 cangkir</span>
                  <span>8 cangkir</span>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Eyebrow>Langkah 04</Eyebrow>
                <h1 className="font-editorial font-normal text-3xl sm:text-4xl leading-[1.08] text-[#0A3D3A]">
                  Kondisi aktivitas paling sering sebelum scan?
                </h1>
                <p className="text-sm text-[#0A3D3A]/70 leading-relaxed">
                  Membantu model AI membedakan lonjakan nadi akibat aktivitas fisik dari stres mental.
                </p>
              </div>
              <div className="space-y-2.5">
                {ACTIVITY_CONTEXTS.map((ctx) => {
                  const selected = activityContext === ctx;
                  return (
                    <button
                      key={ctx}
                      type="button"
                      onClick={() => setActivityContext(ctx)}
                      className={`w-full h-12 px-4 rounded-2xl border text-sm font-medium transition-all cursor-pointer active:scale-[0.99] flex items-center justify-between ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47]'
                          : 'bg-white/85 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      <span>{ctx}</span>
                      {selected && <Check className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Eyebrow>Langkah 05</Eyebrow>
                <h1 className="font-editorial font-normal text-3xl sm:text-4xl leading-[1.08] text-[#0A3D3A]">
                  Seberapa rutin kamu berolahraga?
                </h1>
                <p className="text-sm text-[#0A3D3A]/70 leading-relaxed">
                  Olahraga teratur meningkatkan tonus vagal sehingga skor kalibrasi HRV disesuaikan.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EXERCISE_OPTIONS.map((opt) => {
                  const selected = exerciseFreq === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setExerciseFreq(opt.value)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.98] space-y-1 ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47]'
                          : 'bg-white/85 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      <div className="font-semibold text-sm flex items-center justify-between">
                        <span>{opt.value}</span>
                        {selected && <Check className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />}
                      </div>
                      <p
                        className={`text-xs ${
                          selected ? 'text-[#DDEEEC]/80' : 'text-[#0A3D3A]/65'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Eyebrow>Langkah 06 · Terakhir</Eyebrow>
                <h1 className="font-editorial font-normal text-3xl sm:text-4xl leading-[1.08] text-[#0A3D3A]">
                  Apa tujuan utama pemantauanmu?
                </h1>
                <p className="text-sm text-[#0A3D3A]/70 leading-relaxed">
                  Menjadi fokus utama rekomendasi pemulihan di Dashboard dan Studio Napas.
                </p>
              </div>
              <div className="space-y-2.5">
                {GOAL_OPTIONS.map((goal) => {
                  const selected = primaryGoal === goal.value;
                  return (
                    <button
                      key={goal.value}
                      type="button"
                      onClick={() => setPrimaryGoal(goal.value)}
                      className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.99] flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47]'
                          : 'bg-white/85 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{goal.value}</div>
                        <div
                          className={`text-xs mt-0.5 ${
                            selected ? 'text-[#DDEEEC]/80' : 'text-[#0A3D3A]/65'
                          }`}
                        >
                          {goal.desc}
                        </div>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-[#0FA8A3] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step Navigation Buttons */}
          <div className="flex items-center justify-between gap-3 pt-2">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="h-12 px-5 rounded-full bg-white/80 border border-[#004B47]/15 text-sm font-medium text-[#0A3D3A] inline-flex items-center gap-2 hover:bg-white cursor-pointer active:scale-[0.98]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>
            ) : (
              <div />
            )}

            {step < TOTAL_STEPS - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
                className="h-12 px-7 rounded-full bg-[#004B47] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#063936] cursor-pointer active:scale-[0.98] transition-all"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="h-12 px-7 rounded-full bg-[#FF5A52] text-white text-sm font-semibold inline-flex items-center gap-2 hover:brightness-105 disabled:opacity-50 cursor-pointer active:scale-[0.98] transition-all"
              >
                <span>{submitting ? 'Menyimpan...' : 'Simpan & Masuk Dashboard'}</span>
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Footer Disclaimer */}
        <div className="w-full max-w-lg mx-auto flex items-center justify-between text-[11px] text-[#0A3D3A]/65 pt-2 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0FA8A3]" aria-hidden="true" />
            <span>Disimpan privat untuk kalibrasi scan.</span>
          </span>
          <span className="font-mono">CardiaEdge</span>
        </div>
      </main>
    </div>
  );
}
