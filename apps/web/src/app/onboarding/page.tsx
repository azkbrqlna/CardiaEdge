'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Armchair,
  ArrowLeft,
  Check,
  Coffee,
  Dumbbell,
  Footprints,
  HeartPulse,
  Laptop,
  Loader2,
  Moon,
  ShieldCheck,
  Sun,
  Target,
  Wind,
} from 'lucide-react';
import { Eyebrow, HairlineRule } from '@/components/landing/PolpharmaMotifs';
import { PulseLoadingScreen } from '@/components/ui/PulseLoadingScreen';
import { ACTIVITY_CONTEXTS, INPUT_RANGES } from '@/lib/constants';
import { applyDarkTheme, syncDarkTheme } from '@/lib/theme';
import type {
  ActivityContext,
  AgeGroup,
  ExerciseFrequency,
  PrimaryGoal,
} from '@/lib/types';
import { useRequireAuth } from '@/lib/useSession';

type IconComponent = React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;

const AGE_GROUPS: readonly {
  value: AgeGroup;
  label: string;
  baselineHrv: string;
  bpmRange: string;
}[] = [
  { value: '18-24', label: '18 – 24 tahun', baselineHrv: '45–75 ms', bpmRange: '60–82 BPM' },
  { value: '25-34', label: '25 – 34 tahun', baselineHrv: '38–65 ms', bpmRange: '58–80 BPM' },
  { value: '35-44', label: '35 – 44 tahun', baselineHrv: '30–55 ms', bpmRange: '60–82 BPM' },
  { value: '45+', label: '45 tahun ke atas', baselineHrv: '24–48 ms', bpmRange: '60–85 BPM' },
];

const ACTIVITY_META: Record<
  ActivityContext,
  { icon: IconComponent; desc: string; stageTitle: string; stageHint: string }
> = {
  Istirahat: {
    icon: Armchair,
    desc: 'Duduk santai atau baru bangun dalam kondisi tenang',
    stageTitle: 'Baseline istirahat paling murni',
    stageHint: 'Ideal untuk membaca tonus parasimpatetik tanpa gangguan gerak fisik.',
  },
  'Kerja/Belajar': {
    icon: Laptop,
    desc: 'Di sela fokus layar, tugas kuliah, atau rapat kerja',
    stageTitle: 'Deteksi beban kognitif harian',
    stageHint: 'Membantu memantau kenaikan ketegangan simpatetik selama jam produktif.',
  },
  'Setelah Kafein': {
    icon: Coffee,
    desc: 'Dalam 1–3 jam sesudah minum kopi, teh pekat, atau matcha',
    stageTitle: 'Kompensasi efek stimulan kafein',
    stageHint: 'Model AI memperhitungkan elevasi denyut nadi sementara akibat kafein.',
  },
  'Kurang Tidur': {
    icon: Moon,
    desc: 'Begadang atau durasi tidur semalam di bawah 6 jam',
    stageTitle: 'Deteksi kelelahan sirkadian',
    stageHint: 'Mengenali penurunan RMSSD & cadangan pemulihan akibat kurang tidur.',
  },
  'Pasca Olahraga': {
    icon: Dumbbell,
    desc: 'Dalam 30–60 menit setelah latihan kardio atau beban',
    stageTitle: 'Konteks pemulihan pasca latihan',
    stageHint: 'Mencegah denyut tinggi alami pasca olahraga terbaca sebagai stres mental.',
  },
};

const EXERCISE_OPTIONS: readonly {
  value: ExerciseFrequency;
  desc: string;
  level: number;
  icon: IconComponent;
}[] = [
  { value: 'Jarang', desc: 'Aktivitas ringan / duduk dominan', level: 1, icon: Armchair },
  { value: '1-2x/minggu', desc: 'Olahraga santai akhir pekan', level: 2, icon: Footprints },
  { value: '3-4x/minggu', desc: 'Latihan rutin kebugaran', level: 3, icon: Dumbbell },
  { value: '5+x/minggu', desc: 'Intensitas tinggi / atletik', level: 4, icon: HeartPulse },
];

const GOAL_OPTIONS: readonly {
  value: PrimaryGoal;
  desc: string;
  icon: IconComponent;
  stageHint: string;
}[] = [
  {
    value: 'Kelola Stres',
    desc: 'Deteksi dini beban simpatetik & regulasi napas cepat',
    icon: Wind,
    stageHint: 'Fokus pada penurunan ketegangan saraf lewat Cyclic Sighing & kontrol pemicu.',
  },
  {
    value: 'Perbaiki Tidur',
    desc: 'Pantau kesiapan pemulihan malam & ritme sirkadian',
    icon: Moon,
    stageHint: 'Fokus pada evaluasi kualitas istirahat & relaksasi 4-7-8 menjelang malam.',
  },
  {
    value: 'Fokus Kerja/Kuliah',
    desc: 'Jaga kestabilan otonom di tengah tenggat waktu',
    icon: Target,
    stageHint: 'Fokus pada keseimbangan kognitif lewat Box Breathing 4-4-4-4 & jeda mikro.',
  },
  {
    value: 'Kebugaran Jantung',
    desc: 'Lacak tren resting BPM & tonus vagal mingguan',
    icon: HeartPulse,
    stageHint: 'Fokus pada pelacakan tren RMSSD, SDNN, dan kesiapan pemulihan jangka panjang.',
  },
];

const SLEEP_PRESETS = [5, 6, 7, 8, 9] as const;
const CAFFEINE_PRESETS = [0, 1, 2, 3, 4] as const;

const TOTAL_STEPS = 6;

export default function OnboardingPage() {
  const router = useRouter();
  const { status, user, refresh } = useRequireAuth();

  const [darkMode, setDarkMode] = useState(false);
  const [step, setStep] = useState(0);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('18-24');
  const [sleepHours, setSleepHours] = useState<number>(7);
  const [caffeineCups, setCaffeineCups] = useState<number>(1);
  const [activityContext, setActivityContext] = useState<ActivityContext>('Istirahat');
  const [exerciseFreq, setExerciseFreq] = useState<ExerciseFrequency>('1-2x/minggu');
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal>('Kelola Stres');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      setDarkMode(syncDarkTheme());
    });
  }, []);

  useEffect(() => {
    if (status === 'authenticated' && user?.onboarding_completed) {
      router.replace('/dashboard');
    }
  }, [status, user, router]);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    applyDarkTheme(next);
  };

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
      <PulseLoadingScreen
        title={user?.onboarding_completed ? 'Membuka Dashboard' : 'Menyiapkan Kalibrasi'}
        subtitle={
          user?.onboarding_completed
            ? 'Profil kalibrasi sudah aktif, mengarahkan ke Dashboard…'
            : 'Memuat kalibrasi profil fisiologis awal…'
        }
      />
    );
  }

  const activeAgeMeta = AGE_GROUPS.find((a) => a.value === ageGroup) ?? AGE_GROUPS[0];
  const activeActivityMeta = ACTIVITY_META[activityContext] ?? ACTIVITY_META.Istirahat;
  const ActiveActivityIcon = activeActivityMeta.icon;
  const activeExerciseMeta =
    EXERCISE_OPTIONS.find((e) => e.value === exerciseFreq) ?? EXERCISE_OPTIONS[1];
  const ActiveExerciseIcon = activeExerciseMeta.icon;
  const activeGoalMeta = GOAL_OPTIONS.find((g) => g.value === primaryGoal) ?? GOAL_OPTIONS[0];
  const ActiveGoalIcon = activeGoalMeta.icon;

  const sleepPct = Math.round(((sleepHours - 2) / 10) * 100);
  const sleepRadius = 58;
  const sleepCirc = 2 * Math.PI * sleepRadius;

  return (
    <div className="workspace-shell h-screen h-dvh w-full overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-[#E8F3F1] text-[#0A3D3A] transition-colors duration-300">
      {/* Left Column: Dynamic Context-Synced Visual Stage */}
      <aside className="hidden lg:flex lg:col-span-5 relative bg-[#004B47] text-white p-10 lg:p-12 flex-col justify-between overflow-hidden h-full">
        <div aria-hidden="true" className="absolute inset-0">
          <Image
            src="/hero/rppg-optics.jpg"
            alt=""
            fill
            quality={90}
            sizes="45vw"
            className="object-cover object-center opacity-25"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 88, 83, 0.80) 0%, rgba(0, 68, 64, 0.94) 60%, rgba(0, 46, 44, 0.98) 100%)',
            }}
          />
        </div>

        {/* Top Brand + Step Counter */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5 text-white">
            <span className="relative w-8 h-8 flex items-center justify-center">
              <span aria-hidden="true" className="absolute inset-0 rounded-[9px] border border-white/40" />
              <span aria-hidden="true" className="w-3 h-3 rounded-full bg-[#5EEAD4]" />
            </span>
            <span className="font-sans font-bold text-sm tracking-[-0.02em]">CARDIAEDGE</span>
          </div>
          <span className="font-mono text-xs tabular-nums px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#DDEEEC]">
            0{step + 1} / 0{TOTAL_STEPS}
          </span>
        </div>

        {/* Center Dynamic Visualizer per Step + Active Selection */}
        <div
          key={`visual-${step}-${step === 3 ? activityContext : step === 4 ? exerciseFreq : step === 5 ? primaryGoal : 'static'}`}
          className="relative z-10 my-auto flex flex-col items-center text-center space-y-6 animate-[editorialReveal_380ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          {step === 0 && (
            <>
              <div className="relative w-44 h-44 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#5EEAD4]/25" />
                <div className="absolute inset-4 rounded-full border border-white/15" />
                <div className="w-28 h-28 rounded-full bg-[#0FA8A3]/20 border border-[#5EEAD4] flex flex-col items-center justify-center">
                  <HeartPulse className="w-7 h-7 text-[#5EEAD4] mb-1" aria-hidden="true" />
                  <span className="font-mono text-base font-bold tabular-nums text-white">
                    {ageGroup}
                  </span>
                  <span className="text-[10px] font-mono text-[#DDEEEC]/75">tahun</span>
                </div>
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Referensi Usia</Eyebrow>
                <p className="font-editorial text-2xl text-white">
                  Baseline RMSSD {activeAgeMeta.baselineHrv}
                </p>
                <p className="text-xs text-[#DDEEEC]/75 leading-relaxed">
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
                    stroke={sleepHours >= 7 ? '#5EEAD4' : '#F87171'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={sleepCirc}
                    strokeDashoffset={sleepCirc * (1 - sleepPct / 100)}
                    className="transition-all duration-300 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Moon className="w-5 h-5 text-[#5EEAD4] mb-1" aria-hidden="true" />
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
                <p className="text-xs text-[#DDEEEC]/75 leading-relaxed">
                  {sleepHours >= 7
                    ? 'Rentang 7–9 jam membantu pemulihan variabilitas detak jantung semalaman.'
                    : 'Tidur di bawah 7 jam sering menurunkan RMSSD dan menaikkan skor stres pagi.'}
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
                            ? 'bg-[#F87171]'
                            : 'bg-[#5EEAD4]'
                          : 'bg-white/15'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Stimulasi Kafein</Eyebrow>
                <p className="font-editorial text-2xl text-white inline-flex items-center gap-2 justify-center">
                  <Coffee className="w-5 h-5 text-[#5EEAD4]" aria-hidden="true" />
                  <span>{caffeineCups} cangkir / hari</span>
                </p>
                <p className="text-xs text-[#DDEEEC]/75 leading-relaxed">
                  {caffeineCups === 0
                    ? 'Bebas stimulan kafein, pembacaan denyut lebih stabil sepanjang hari.'
                    : caffeineCups <= 2
                    ? 'Asupan moderat, minim gangguan variabilitas detak.'
                    : 'Asupan tinggi dapat menaikkan BPM istirahat sementara.'}
                </p>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="flex flex-col items-center justify-center gap-3 py-4">
                <ActiveActivityIcon className="w-16 h-16 text-[#5EEAD4]" aria-hidden={true} />
                <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#DDEEEC]">
                  {activityContext}
                </span>
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Konteks Scan Otomatis</Eyebrow>
                <p className="font-editorial text-2xl text-white">
                  {activeActivityMeta.stageTitle}
                </p>
                <p className="text-xs text-[#DDEEEC]/75 leading-relaxed">
                  {activeActivityMeta.stageHint}
                </p>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="relative w-44 h-44 flex items-center justify-center">
                {[1, 2, 3, 4].map((ring) => {
                  const active = ring <= activeExerciseMeta.level;
                  const size = 60 + ring * 28;
                  return (
                    <div
                      key={ring}
                      style={{ width: `${size}px`, height: `${size}px` }}
                      className={`absolute rounded-full border transition-all duration-500 ${
                        active
                          ? 'border-[#5EEAD4]/70 bg-[#5EEAD4]/[0.07]'
                          : 'border-white/12'
                      }`}
                    />
                  );
                })}
                <ActiveExerciseIcon
                  className="relative z-10 w-8 h-8 text-[#5EEAD4]"
                  aria-hidden={true}
                />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Adaptasi Kardiovaskular</Eyebrow>
                <p className="font-editorial text-2xl text-white">{exerciseFreq}</p>
                <p className="text-xs text-[#DDEEEC]/75 leading-relaxed">
                  {activeExerciseMeta.desc}
                </p>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="flex flex-col items-center justify-center gap-3 py-4">
                <ActiveGoalIcon className="w-16 h-16 text-[#5EEAD4]" aria-hidden={true} />
                <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#DDEEEC]">
                  Target Aktif
                </span>
              </div>
              <div className="space-y-1.5 max-w-xs">
                <Eyebrow light>Fokus Utama</Eyebrow>
                <p className="font-editorial text-2xl text-white">{primaryGoal}</p>
                <p className="text-xs text-[#DDEEEC]/75 leading-relaxed">
                  {activeGoalMeta.stageHint}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Live Calibration Preview Strip */}
        <div className="relative z-10 space-y-3">
          <HairlineRule dark />
          <div className="grid grid-cols-4 gap-2 text-left pt-1">
            <div>
              <span className="block text-[10px] font-mono uppercase text-[#DDEEEC]/60">Usia</span>
              <span className="text-xs font-mono font-semibold text-white">{ageGroup}</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono uppercase text-[#DDEEEC]/60">Tidur</span>
              <span className="text-xs font-mono font-semibold text-white tabular-nums">
                {sleepHours}j
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-mono uppercase text-[#DDEEEC]/60">
                Kafein
              </span>
              <span className="text-xs font-mono font-semibold text-white tabular-nums">
                {caffeineCups}c
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-mono uppercase text-[#DDEEEC]/60">
                Konteks
              </span>
              <span className="text-xs font-mono font-semibold text-[#5EEAD4] truncate block">
                {activityContext}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column: Interactive Calibration Flow */}
      <main className="lg:col-span-7 h-full overflow-y-auto px-6 sm:px-10 lg:px-16 py-6 sm:py-8 flex flex-col justify-between">
        {/* Top Bar: Stepper + Theme Toggle */}
        <div className="w-full max-w-lg mx-auto space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#004B47]/70 min-w-0">
              <Activity className="w-3.5 h-3.5 text-[#0FA8A3] shrink-0" aria-hidden="true" />
              <span className="truncate">Kalibrasi · {user.full_name}</span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-[11px] font-mono uppercase tracking-wider tabular-nums font-semibold text-[#004B47]">
                {step + 1} / {TOTAL_STEPS}
              </span>
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                className="min-h-[44px] min-w-[44px] rounded-full bg-white/80 border border-[#004B47]/15 text-[#0A3D3A] inline-flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Interactive 6-Segment Stepper */}
          <div className="grid grid-cols-6 gap-1.5" role="list" aria-label="Progres langkah kalibrasi">
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
              const reached = idx <= step;
              const current = idx === step;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Langkah ${idx + 1} dari ${TOTAL_STEPS}`}
                  aria-current={current ? 'step' : undefined}
                  className="py-2 cursor-pointer group"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      current
                        ? 'bg-[#0FA8A3] dark:bg-[#5EEAD4]'
                        : reached
                        ? 'bg-[#004B47]/55 dark:bg-[#5EEAD4]/45'
                        : 'bg-[#D5E7E4] dark:bg-white/12 group-hover:bg-[#0FA8A3]/40'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Content */}
        <div
          key={`step-${step}`}
          className="w-full max-w-lg mx-auto my-auto py-6 space-y-6 animate-[editorialReveal_380ms_cubic-bezier(0.22,1,0.36,1)_both]"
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
                      aria-pressed={selected}
                      onClick={() => setAgeGroup(item.value)}
                      className={`p-4 min-h-[72px] rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47] dark:border-[#5EEAD4]/60'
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
                      {selected && (
                        <Check className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
                      )}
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

              <div className="flex flex-wrap gap-2">
                {SLEEP_PRESETS.map((hrs) => {
                  const active = sleepHours === hrs;
                  return (
                    <button
                      key={hrs}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSleepHours(hrs)}
                      className={`min-h-[44px] px-4 rounded-full border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#004B47] text-white border-[#004B47] dark:border-[#5EEAD4]/60'
                          : 'bg-white/80 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      {hrs} jam
                    </button>
                  );
                })}
              </div>

              <div className="space-y-4 pt-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/65">
                    Durasi Tidur
                  </span>
                  <span className="font-mono text-4xl font-bold tabular-nums text-[#004B47]">
                    {sleepHours}{' '}
                    <span className="text-base font-normal text-[#0A3D3A]/65">jam</span>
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

              <div className="flex flex-wrap gap-2">
                {CAFFEINE_PRESETS.map((cups) => {
                  const active = caffeineCups === cups;
                  return (
                    <button
                      key={cups}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCaffeineCups(cups)}
                      className={`min-h-[44px] px-4 rounded-full border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#004B47] text-white border-[#004B47] dark:border-[#5EEAD4]/60'
                          : 'bg-white/80 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      {cups === 0 ? '0 (Tidak)' : `${cups} cangkir`}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-4 pt-1">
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
                  Membantu model AI membedakan lonjakan nadi akibat aktivitas fisik dari stres
                  mental.
                </p>
              </div>
              <div className="space-y-2.5">
                {ACTIVITY_CONTEXTS.map((ctx) => {
                  const selected = activityContext === ctx;
                  const meta = ACTIVITY_META[ctx];
                  const Icon = meta.icon;
                  return (
                    <button
                      key={ctx}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActivityContext(ctx)}
                      className={`w-full p-3.5 min-h-[60px] rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.99] flex items-center justify-between gap-3.5 ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47] dark:border-[#5EEAD4]/60'
                          : 'bg-white/85 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            selected
                              ? 'text-[#5EEAD4]'
                              : 'text-[#004B47] dark:text-[#5EEAD4]'
                          }`}
                          aria-hidden={true}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm">{ctx}</div>
                          <div
                            className={`text-xs mt-0.5 leading-snug ${
                              selected ? 'text-[#DDEEEC]/80' : 'text-[#0A3D3A]/65'
                            }`}
                          >
                            {meta.desc}
                          </div>
                        </div>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
                      )}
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
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setExerciseFreq(opt.value)}
                      className={`p-4 min-h-[96px] rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.98] space-y-2 ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47] dark:border-[#5EEAD4]/60'
                          : 'bg-white/85 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            selected
                              ? 'text-[#5EEAD4]'
                              : 'text-[#004B47] dark:text-[#5EEAD4]'
                          }`}
                          aria-hidden={true}
                        />
                        {selected && <Check className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />}
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{opt.value}</div>
                        <p
                          className={`text-xs mt-0.5 leading-snug ${
                            selected ? 'text-[#DDEEEC]/80' : 'text-[#0A3D3A]/65'
                          }`}
                        >
                          {opt.desc}
                        </p>
                      </div>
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
                  const Icon = goal.icon;
                  return (
                    <button
                      key={goal.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setPrimaryGoal(goal.value)}
                      className={`w-full p-3.5 min-h-[64px] rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.99] flex items-center justify-between gap-3.5 ${
                        selected
                          ? 'bg-[#004B47] text-white border-[#004B47] dark:border-[#5EEAD4]/60'
                          : 'bg-white/85 text-[#0A3D3A] border-[#004B47]/15 hover:border-[#0FA8A3]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            selected
                              ? 'text-[#5EEAD4]'
                              : 'text-[#004B47] dark:text-[#5EEAD4]'
                          }`}
                          aria-hidden={true}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm">{goal.value}</div>
                          <div
                            className={`text-xs mt-0.5 leading-snug ${
                              selected ? 'text-[#DDEEEC]/80' : 'text-[#0A3D3A]/65'
                            }`}
                          >
                            {goal.desc}
                          </div>
                        </div>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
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
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="h-12 px-7 rounded-full bg-[#C9382E] text-white text-sm font-semibold inline-flex items-center gap-2 hover:brightness-105 disabled:opacity-50 cursor-pointer active:scale-[0.98] transition-all"
              >
                <span>{submitting ? 'Menyimpan...' : 'Simpan & Masuk Dashboard'}</span>
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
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
