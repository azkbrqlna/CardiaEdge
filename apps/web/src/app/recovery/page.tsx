'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Wind,
  CheckCircle2,
  Circle,
  Flame,
  AlertCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useSession } from '@/lib/useSession';
import { getStorage } from '@/lib/storage';
import { apiClient } from '@/lib/api';
import { getLocalDateString } from '@/lib/date';
import { calculateStreakFromLogs } from '@/lib/streak';
import type { DailyLog, StoredPlan, StoredScan } from '@/lib/types';

export default function RecoveryPage() {
  const { status } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latestScan, setLatestScan] = useState<StoredScan | null>(null);
  const [plan, setPlan] = useState<StoredPlan | null>(null);
  const [logs, setLogs] = useState<DailyLog[]>([]);

  // Check-in form state
  const [moodScore, setMoodScore] = useState<number>(4);
  const [sleepHours, setSleepHours] = useState<string>('7');
  const [notes, setNotes] = useState<string>('');
  const [submittingLog, setSubmittingLog] = useState(false);
  const [logSaved, setLogSaved] = useState(false);

  const [todayStr, setTodayStr] = useState<string>('');

  useEffect(() => {
    if (status === 'loading') return;
    let isActive = true;
    const isUser = status === 'authenticated';
    const storage = getStorage(isUser);

    storage
      .getLatestScan()
      .then(async (scan) => {
        if (!isActive) return;
        setTodayStr(getLocalDateString());
        setLatestScan(scan);
        if (!scan) {
          setLoading(false);
          return;
        }

        let currentPlan = await storage.getPlan(scan.id);
        if (!currentPlan) {
          try {
            const res = await apiClient.generatePlan(scan.input, scan.result);
            currentPlan = await storage.savePlan(scan.id, res);
          } catch {
            // Fallback jika API gagal
            const fallbackRes = await apiClient.generatePlan(scan.input, scan.result);
            currentPlan = await storage.savePlan(scan.id, fallbackRes);
          }
        }

        const logsList = await storage.listLogs();
        if (!isActive) return;
        setPlan(currentPlan);
        setLogs(logsList);
        setLoading(false);
      })
      .catch((err) => {
        if (!isActive) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat rencana pemulihan.');
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [status]);

  const handleToggleDay = async (dayId: string, currentCompleted: boolean) => {
    if (!plan) return;
    const isUser = status === 'authenticated';
    const storage = getStorage(isUser);
    const updatedDay = await storage.setMissionCompleted(dayId, !currentCompleted);
    if (!updatedDay) return;

    setPlan({
      ...plan,
      days: plan.days.map((d) => (d.id === dayId ? updatedDay : d)),
    });
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLog(true);
    const isUser = status === 'authenticated';
    const storage = getStorage(isUser);
    const today = getLocalDateString();

    try {
      const newLog: DailyLog = {
        log_date: today,
        morning_bpm: latestScan ? latestScan.input.heart_rate_bpm : null,
        morning_rmssd: latestScan ? latestScan.input.rmssd_ms : null,
        mood_score: moodScore,
        sleep_hours: parseFloat(sleepHours) || 7,
        notes: notes.trim() || null,
      };
      const saved = await storage.upsertLog(newLog);
      const nextLogs = [...logs.filter((l) => l.log_date !== today), saved].sort((a, b) =>
        a.log_date.localeCompare(b.log_date),
      );
      setLogs(nextLogs);
      setLogSaved(true);
      setTimeout(() => setLogSaved(false), 3000);
    } catch {
      // ignore
    } finally {
      setSubmittingLog(false);
    }
  };

  const logDates = logs.map((l) => l.log_date);
  const streakRes = calculateStreakFromLogs(logDates, todayStr);
  const isActiveToday = logDates.includes(todayStr);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] mb-1">
              <Sparkles className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>Regulasi Autonom &amp; Pemulihan</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Protokol Pemulihan 7 Hari</h1>
          </div>
          <Link
            href="/breathe"
            className="min-h-[44px] px-5 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2 shadow-sm hover:opacity-95"
          >
            <Wind className="w-4 h-4" aria-hidden="true" />
            <span>Studio Napas &amp; Biofeedback</span>
          </Link>
        </div>

        {/* Loading / Error / Empty */}
        {loading && (
          <div className="h-64 rounded-2xl bg-[var(--surface)] border hairline-border animate-pulse" />
        )}

        {error && (
          <div className="rounded-2xl border border-[var(--accent)] bg-[var(--surface)] p-6 text-[var(--accent)] flex items-center gap-3">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        {!loading && !error && !latestScan && (
          <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-8 sm:p-12 text-center space-y-6 max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display font-bold text-xl sm:text-2xl">Lakukan Pemindaian Terlebih Dahulu</h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Protokol pemulihan otonom 7 hari dan teknik pernapasan instan disesuaikan secara khusus dengan hasil profil otonom Anda.
              </p>
            </div>
            <Link
              href="/scan"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm shadow-md"
            >
              Mulai Pemindaian Sekarang
            </Link>
          </div>
        )}

        {!loading && !error && latestScan && plan && (
          <>
            {/* Immediate Action Card */}
            <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--primary)] font-bold">
                  Aksi Penurunan Stres Seketika
                </span>
                <span className="text-xs font-mono bg-[var(--primary)]/10 text-[var(--primary)] px-3 py-1 rounded-full font-bold">
                  Sumber: {plan.source === 'gemini' ? 'AI Gemini' : 'Protokol Standar'}
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-display font-extrabold text-2xl">
                  {plan.immediate_action.title}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  {plan.immediate_action.rationale}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[var(--bg)]/50 p-5 rounded-xl border hairline-border">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">Teknik Napas</span>
                  <p className="font-bold text-sm text-[var(--primary)]">{plan.immediate_action.technique}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)]">Durasi</span>
                  <p className="font-bold text-sm flex items-center gap-1">
                    <Clock className="w-4 h-4 text-[var(--ink-muted)]" />
                    {plan.immediate_action.duration_minutes} Menit
                  </p>
                </div>
                <div className="flex items-center justify-end">
                  <Link
                    href="/breathe"
                    className="min-h-[40px] px-4 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-2 shadow-sm"
                  >
                    <span>Mulai Studio Napas</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-mono uppercase text-[var(--ink-muted)]">Panduan Langkah:</p>
                <ol className="space-y-2">
                  {plan.immediate_action.steps.map((step, idx) => (
                    <li key={idx} className="text-sm flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed text-[var(--ink-muted)]">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* 7-Day Regulation Plan */}
            <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">Rencana Regulasi Otonom 7 Hari</h3>
                <span className="text-xs font-mono text-[var(--ink-muted)]">
                  {plan.days.filter((d) => d.is_completed).length} / 7 Selesai
                </span>
              </div>

              <div className="space-y-3">
                {plan.days.map((day) => (
                  <div
                    key={day.id}
                    onClick={() => handleToggleDay(day.id, day.is_completed)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-4 ${
                      day.is_completed
                        ? 'bg-[var(--primary)]/5 border-[var(--primary)]/30 opacity-75'
                        : 'bg-[var(--bg)]/40 border hairline-border hover:border-[var(--primary)]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-label={`Tandai hari ${day.day} selesai`}
                      className="mt-1 text-[var(--primary)] focus:outline-none"
                    >
                      {day.is_completed ? (
                        <CheckCircle2 className="w-6 h-6 fill-[var(--primary)] text-[var(--on-primary)]" />
                      ) : (
                        <Circle className="w-6 h-6 text-[var(--ink-muted)]" />
                      )}
                    </button>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-xs font-mono uppercase font-bold text-[var(--primary)]">
                          Hari {day.day} · {day.breathing_technique}
                        </span>
                        <span className="text-xs font-mono text-[var(--ink-muted)]">
                          ~{day.estimated_minutes} menit
                        </span>
                      </div>
                      <h4 className={`font-bold text-base ${day.is_completed ? 'line-through' : ''}`}>
                        {day.title}
                      </h4>
                      <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{day.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Morning Check-in & Streak */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-6 flex flex-col justify-center items-center text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                  <Flame className="w-6 h-6 fill-[var(--accent)]" />
                </div>
                <div>
                  <span className="font-display font-black text-4xl tabular-nums">
                    {streakRes.current_streak}
                  </span>
                  <p className="text-xs font-mono uppercase text-[var(--ink-muted)] mt-1">Hari Streak Konsisten</p>
                </div>
                <p className="text-xs text-[var(--ink-muted)]">
                  {isActiveToday ? 'Check-in hari ini sudah selesai.' : 'Lakukan check-in pagi hari ini!'}
                </p>
              </div>

              <div className="md:col-span-2 rounded-2xl border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base">Check-in Pagi Harian</h3>
                  <span className="text-xs font-mono text-[var(--ink-muted)]">{todayStr}</span>
                </div>

                <form onSubmit={handleLogSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase text-[var(--ink-muted)]">Mood Score (1–5)</label>
                      <select
                        value={moodScore}
                        onChange={(e) => setMoodScore(Number(e.target.value))}
                        className="w-full min-h-[40px] px-3 rounded-xl border hairline-border bg-[var(--bg)] text-sm"
                      >
                        <option value={5}>5 — Sangat Tenang &amp; Segar</option>
                        <option value={4}>4 — Baik &amp; Terkendali</option>
                        <option value={3}>3 — Netral / Biasa</option>
                        <option value={2}>2 — Lelah / Cukup Tegang</option>
                        <option value={1}>1 — Sangat Stres / Kewalahan</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase text-[var(--ink-muted)]">Jam Tidur Semalam</label>
                      <input
                        type="number"
                        step="0.5"
                        min="2"
                        max="12"
                        value={sleepHours}
                        onChange={(e) => setSleepHours(e.target.value)}
                        className="w-full min-h-[40px] px-3 rounded-xl border hairline-border bg-[var(--bg)] text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase text-[var(--ink-muted)]">Catatan Singkat (Opsional)</label>
                    <input
                      type="text"
                      maxLength={500}
                      placeholder="Contoh: Tidur nyenyak, minum air putih cukup..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl border hairline-border bg-[var(--bg)] text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {logSaved && (
                      <span className="text-xs text-[var(--primary)] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Check-in berhasil disimpan!
                      </span>
                    )}
                    <button
                      type="submit"
                      disabled={submittingLog}
                      className="ml-auto min-h-[40px] px-5 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-xs shadow-sm hover:opacity-95 disabled:opacity-50"
                    >
                      {submittingLog ? 'Menyimpan...' : 'Simpan Check-in Harian'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
