'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Circle,
  Flame,
  HeartPulse,
  Loader2,
  Wind,
} from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppWorkspaceShell } from '@/components/layout/AppWorkspaceShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { apiClient } from '@/lib/api';
import { formatIndonesianDate, getLocalDateString } from '@/lib/date';
import { mockGeneratePlan } from '@/lib/mockApi';
import { remoteStorage } from '@/lib/storage';
import { calculateStreakFromLogs } from '@/lib/streak';
import type { DailyLog, StoredPlan, StoredScan } from '@/lib/types';

function resolveBreatheProtocol(technique: string): string {
  const lower = technique.toLowerCase();
  if (lower.includes('coherent') || lower.includes('5-5') || lower.includes('reson')) {
    return 'coherent-55';
  }
  if (lower.includes('box') || lower.includes('4-4-4-4')) return 'box-4444';
  if (lower.includes('4-7-8')) return '4-7-8';
  return 'cyclic-sighing';
}

function RecoveryContent() {
  const [latestScan, setLatestScan] = useState<StoredScan | null>(null);
  const [plan, setPlan] = useState<StoredPlan | null>(null);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [togglingDayId, setTogglingDayId] = useState<string | null>(null);
  const [savingCheckIn, setSavingCheckIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const autoGenPromiseRef = useRef<{ scanId: string; promise: Promise<StoredPlan> } | null>(null);

  // Daily check-in form state
  const [todayStr, setTodayStr] = useState('');
  const [moodScore, setMoodScore] = useState(4);
  const [sleepHours, setSleepHours] = useState(7);
  const [notes, setNotes] = useState('');
  const [checkInSaved, setCheckInSaved] = useState(false);

  const generateAndSavePlan = useCallback(async (targetScan: StoredScan): Promise<StoredPlan> => {
    let res;
    try {
      res = await apiClient.generatePlan(targetScan.input, targetScan.result);
    } catch {
      res = mockGeneratePlan(targetScan.result.profile_name);
    }
    return remoteStorage.savePlan(targetScan.id, res);
  }, []);

  useEffect(() => {
    let active = true;
    const localToday = getLocalDateString();
    Promise.all([remoteStorage.getLatestScan(), remoteStorage.listLogs()])
      .then(async ([scan, allLogs]) => {
        if (!active) return;
        setTodayStr(localToday);
        setLatestScan(scan);
        setLogs(allLogs);
        const todayLog = allLogs.find((l) => l.log_date === localToday);
        if (todayLog) {
          if (todayLog.mood_score !== null) setMoodScore(todayLog.mood_score);
          if (todayLog.sleep_hours !== null) setSleepHours(todayLog.sleep_hours);
          if (todayLog.notes) setNotes(todayLog.notes);
        }

        if (!scan) {
          setLoading(false);
          return;
        }

        const existingPlan = await remoteStorage.getPlan(scan.id);
        if (!active) return;

        if (existingPlan) {
          setPlan(existingPlan);
          setLoading(false);
          return;
        }

        // Otomatis susun protokol 7 hari begitu halaman dibuka jika scan terbaru belum punya protokol
        setLoading(false);
        setGenerating(true);

        if (autoGenPromiseRef.current?.scanId !== scan.id) {
          autoGenPromiseRef.current = {
            scanId: scan.id,
            promise: generateAndSavePlan(scan),
          };
        }

        try {
          const saved = await autoGenPromiseRef.current.promise;
          if (active) {
            setPlan(saved);
          }
        } catch (err) {
          if (autoGenPromiseRef.current?.scanId === scan.id) {
            autoGenPromiseRef.current = null;
          }
          if (active) {
            setErrorMsg(
              err instanceof Error ? err.message : 'Gagal menyusun protokol pemulihan otomatis.',
            );
          }
        } finally {
          if (active) setGenerating(false);
        }
      })
      .catch(() => {
        if (active) {
          setErrorMsg('Gagal memuat data pemulihan. Silakan muat ulang halaman.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [generateAndSavePlan]);

  const handleGeneratePlan = async (scanToUse?: StoredScan) => {
    const targetScan = scanToUse ?? latestScan;
    if (!targetScan || generating) return;

    setErrorMsg(null);
    setGenerating(true);
    try {
      const saved = await generateAndSavePlan(targetScan);
      autoGenPromiseRef.current = {
        scanId: targetScan.id,
        promise: Promise.resolve(saved),
      };
      setPlan(saved);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyusun protokol pemulihan.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleDay = async (dayId: string, done: boolean) => {
    if (togglingDayId === dayId) return;
    setErrorMsg(null);
    setTogglingDayId(dayId);
    try {
      const updated = await remoteStorage.setMissionCompleted(dayId, done);
      if (!updated) return;
      setPlan((prev) =>
        prev
          ? {
              ...prev,
              days: prev.days.map((d) => (d.id === dayId ? updated : d)),
            }
          : prev,
      );
    } catch {
      setErrorMsg('Gagal memperbarui status misi harian.');
    } finally {
      setTogglingDayId((prev) => (prev === dayId ? null : prev));
    }
  };

  const handleSaveCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingCheckIn) return;
    setErrorMsg(null);
    setSavingCheckIn(true);
    try {
      const dateToSave = todayStr || getLocalDateString();
      await remoteStorage.upsertLog({
        log_date: dateToSave,
        morning_bpm: latestScan?.input.heart_rate_bpm ?? null,
        morning_rmssd: latestScan?.input.rmssd_ms ?? null,
        mood_score: moodScore,
        sleep_hours: sleepHours,
        notes: notes.trim() || null,
      });
      const updatedLogs = await remoteStorage.listLogs();
      setLogs(updatedLogs);
      setCheckInSaved(true);
      window.setTimeout(() => setCheckInSaved(false), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan check-in harian.');
    } finally {
      setSavingCheckIn(false);
    }
  };

  const streak = todayStr
    ? calculateStreakFromLogs(
        logs.map((l) => l.log_date),
        todayStr,
      )
    : { current_streak: 0, longest_streak: 0 };
  const completedCount = plan ? plan.days.filter((d) => d.is_completed).length : 0;

  return (
    <AppWorkspaceShell
      eyebrow="AI Recovery Coach · Protokol 7 Hari"
      title={
        <>
          Rencana{' '}
          <span className="font-editorial italic font-normal text-[#004B47]">
            pemulihan otonom
          </span>{' '}
          yang realistis.
        </>
      }
      subtitle="Aksi seketika 3–5 menit untuk meredakan beban simpatetik, protokol regulasi 7 hari, dan check-in harian tanpa tekanan streak."
      headerRight={
        <Link
          href="/breathe"
          className="h-11 px-6 rounded-full bg-[#C9382E] text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-105 transition-all"
        >
          <Wind className="w-4 h-4" aria-hidden="true" />
          <span>Buka Studio Napas</span>
        </Link>
      }
    >
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[#FF5A52]/10 border border-[#FF5A52]/30 flex items-center justify-between gap-3 text-xs text-[#991B1B]"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#FF5A52] shrink-0" aria-hidden="true" />
            <span className="font-medium">{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-xs font-semibold underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-3xl bg-white/70 border border-[#004B47]/10 animate-pulse" />
      ) : !latestScan ? (
        <div className="rounded-3xl bg-white p-8 sm:p-12 border border-[#004B47]/15 text-center max-w-2xl mx-auto space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#DDEEEC] mx-auto flex items-center justify-center">
            <HeartPulse className="w-7 h-7 text-[#004B47]" aria-hidden="true" />
          </div>
          <h2 className="font-bold text-2xl">Belum Ada Hasil Scan untuk Protokol</h2>
          <p className="text-sm text-[#0A3D3A]/75 leading-relaxed">
            Protokol pemulihan disesuaikan dengan profil otonom dari hasil scan terakhirmu. Mulai
            scan 20 detik untuk menyusun rencana pemulihan personalmu.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/scan"
              className="h-11 px-6 rounded-full bg-[#C9382E] text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-105"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Mulai Scan 20 Detik</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Immediate Action + 7-Day Plan */}
          <div className="lg:col-span-8 space-y-6">
            {!plan ? (
              generating ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-3xl bg-white p-7 sm:p-8 border border-[#004B47]/15 space-y-6"
                >
                  <div className="flex items-center gap-3.5">
                    <Loader2 className="w-5 h-5 text-[#0FA8A3] animate-spin shrink-0" aria-hidden="true" />
                    <div>
                      <h2 className="font-bold text-xl text-[#0A3D3A]">
                        Menyusun Protokol 7 Hari untuk &ldquo;{latestScan.result.profile_name}&rdquo;...
                      </h2>
                      <p className="text-xs text-[#0A3D3A]/70 mt-0.5">
                        Menyesuaikan aksi seketika dan jadwal regulasi dengan skor stres{' '}
                        {latestScan.result.stress_score}/100.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3 animate-pulse">
                    <div className="h-28 rounded-2xl bg-[#DDEEEC]/65" />
                    <div className="h-12 rounded-xl bg-[#DDEEEC]/50" />
                    <div className="h-12 rounded-xl bg-[#DDEEEC]/50" />
                    <div className="h-12 rounded-xl bg-[#DDEEEC]/45" />
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl bg-white p-8 border border-[#004B47]/15 space-y-4">
                  <div className="flex items-center gap-3">
                    <NumberBadge value="01" />
                    <div>
                      <h2 className="font-bold text-xl">
                        Protokol untuk &ldquo;{latestScan.result.profile_name}&rdquo; Belum Tersusun
                      </h2>
                      <p className="text-xs text-[#0A3D3A]/70">
                        Skor stres terakhir: {latestScan.result.stress_score}/100. Klik tombol di
                        bawah untuk mencoba menyusun ulang.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={generating}
                    onClick={() => void handleGeneratePlan()}
                    className="min-h-[44px] px-6 rounded-full bg-[#004B47] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#063936] disabled:opacity-60 cursor-pointer"
                  >
                    <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Coba Susun Protokol</span>
                  </button>
                </div>
              )
            ) : (
              <>
                {/* Immediate Action Card */}
                <section className="rounded-3xl bg-[#004B47] text-white p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#C9382E] text-white text-xs font-semibold">
                        Aksi Seketika · {plan.immediate_action.duration_minutes} Menit
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full border text-[11px] font-mono ${
                          plan.source === 'gemini'
                            ? 'bg-white/10 border-[#5EEAD4]/40 text-[#5EEAD4]'
                            : 'bg-white/10 border-white/20 text-[#DDEEEC]'
                        }`}
                      >
                        {plan.source === 'gemini' ? 'Dibuat oleh AI' : 'Protokol standar'}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-[#DDEEEC]/80">
                      Teknik: {plan.immediate_action.technique}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-editorial font-normal text-3xl text-white">
                      {plan.immediate_action.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#DDEEEC]/85 mt-1.5 leading-relaxed">
                      {plan.immediate_action.rationale}
                    </p>
                  </div>

                  <ol className="space-y-2.5">
                    {plan.immediate_action.steps.map((step, i) => (
                      <li key={step} className="flex items-start gap-3 text-sm text-white/95">
                        <span className="w-6 h-6 rounded-full bg-white/15 text-xs font-mono flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>

                  <Link
                    href={`/breathe?protocol=${resolveBreatheProtocol(plan.immediate_action.technique)}`}
                    className="min-h-[44px] px-5 rounded-full bg-white text-[#004B47] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#DDEEEC] transition-colors"
                  >
                    <Wind className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />
                    <span>Praktikkan di Studio Napas</span>
                  </Link>
                </section>

                {/* Open-Canvas 7-Day Checklist (tanpa card putih) */}
                <section className="pt-2 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <NumberBadge value="02" />
                      <div>
                        <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                          Protokol Regulasi 7 Hari
                        </h2>
                        <p className="text-xs text-[#0A3D3A]/70">
                          {completedCount} dari {plan.days.length} hari selesai
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs px-3 py-1 rounded-full bg-[#0FA8A3]/15 text-[#004B47] font-semibold tabular-nums">
                      {Math.round((completedCount / Math.max(1, plan.days.length)) * 100)}%
                    </span>
                  </div>

                  <div className="divide-y divide-[#004B47]/10 border-y border-[#004B47]/10">
                    {plan.days.map((day) => (
                      <button
                        key={day.id}
                        type="button"
                        disabled={togglingDayId === day.id}
                        aria-pressed={day.is_completed}
                        onClick={() => void handleToggleDay(day.id, !day.is_completed)}
                        className={`w-full text-left py-4 px-3 transition-colors active:scale-[0.99] disabled:opacity-60 cursor-pointer flex items-start gap-3.5 ${
                          day.is_completed
                            ? 'bg-[#0FA8A3]/10'
                            : 'hover:bg-[#004B47]/[0.04]'
                        }`}
                      >
                        {day.is_completed ? (
                          <CheckCircle2
                            className="w-5 h-5 text-[#0FA8A3] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="w-5 h-5 text-[#004B47]/35 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                        <div className="flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#0A3D3A]">
                              Hari {day.day}: {day.title}
                            </span>
                            <span className="text-[11px] font-mono text-[#0A3D3A]/65">
                              {day.breathing_technique} · {day.estimated_minutes} mnt
                            </span>
                          </div>
                          <p className="text-xs text-[#0A3D3A]/75 leading-relaxed">
                            {day.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>

          {/* Right: Open-Canvas Daily Check-In & Supportive Streak */}
          <div className="lg:col-span-4 lg:border-l lg:border-[#004B47]/12 lg:pl-8 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Flame className="w-5 h-5 text-[#FF5A52]" aria-hidden="true" />
                  <h2 className="font-editorial font-normal text-2xl">Ritme Check-In</h2>
                </div>
                <span className="font-mono text-xs text-[#0A3D3A]/65">
                  Terpanjang: {streak.longest_streak} hari
                </span>
              </div>
              <div className="py-4 border-y border-[#004B47]/12 flex items-baseline justify-between">
                <span className="text-xs text-[#0A3D3A]/80">Konsistensi Saat Ini</span>
                <span className="font-mono text-3xl font-bold tabular-nums text-[#004B47]">
                  {streak.current_streak} hari
                </span>
              </div>
              <p className="text-[11px] text-[#0A3D3A]/65 leading-relaxed">
                Tidak masalah jika terlewat satu hari. Fokus kita adalah kesadaran diri, bukan
                kesempurnaan angka.
              </p>

              {/* 30-Day Autonomic Calendar Heatmap */}
              {todayStr && (
                <div className="pt-2 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#0A3D3A]/65">
                    <span>Peta 30 Hari Terakhir</span>
                    <span>{logs.length} log</span>
                  </div>
                  <div className="grid grid-cols-10 gap-1.5" role="grid" aria-label="Peta konsistensi check-in 30 hari">
                    {(() => {
                      const [y, m, d] = todayStr.split('-').map(Number);
                      const base = new Date(y, m - 1, d);
                      const logMap = new Map(logs.map((l) => [l.log_date, l]));
                      const cells = [];
                      for (let offset = 29; offset >= 0; offset--) {
                        const dt = new Date(base);
                        dt.setDate(base.getDate() - offset);
                        const iso = getLocalDateString(dt);
                        const entry = logMap.get(iso);
                        const mood = entry?.mood_score ?? 0;
                        const tone =
                          mood >= 5
                            ? 'bg-[#004B47] dark:bg-[#5EEAD4]'
                            : mood >= 4
                            ? 'bg-[#0FA8A3] dark:bg-[#2DD4BF]'
                            : mood >= 3
                            ? 'bg-[#0FA8A3]/55 dark:bg-[#0FA8A3]/55'
                            : mood >= 1
                            ? 'bg-[#FF5A52]/70 dark:bg-[#F87171]/75'
                            : 'bg-[#004B47]/10 dark:bg-white/[0.08]';
                        const title = entry
                          ? `${formatIndonesianDate(iso)} · Mood ${entry.mood_score ?? '-'}/5 · Tidur ${entry.sleep_hours ?? '-'}j`
                          : `${formatIndonesianDate(iso)} · Belum ada check-in`;
                        cells.push(
                          <div
                            key={iso}
                            title={title}
                            className={`aspect-square rounded-[5px] transition-transform hover:scale-110 ${tone}`}
                          />,
                        );
                      }
                      return cells;
                    })()}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#0A3D3A]/55">
                    <span>30 hari lalu</span>
                    <div className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-[3px] bg-[#004B47]/10 dark:bg-white/[0.08]" />
                      <span className="w-2.5 h-2.5 rounded-[3px] bg-[#FF5A52]/70 dark:bg-[#F87171]/75" />
                      <span className="w-2.5 h-2.5 rounded-[3px] bg-[#0FA8A3]/55 dark:bg-[#0FA8A3]/55" />
                      <span className="w-2.5 h-2.5 rounded-[3px] bg-[#0FA8A3] dark:bg-[#2DD4BF]" />
                      <span className="w-2.5 h-2.5 rounded-[3px] bg-[#004B47] dark:bg-[#5EEAD4]" />
                    </div>
                    <span>Hari ini</span>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSaveCheckIn}
              className="pt-6 border-t border-[#004B47]/12 space-y-5"
            >
              <div className="flex items-center gap-2.5">
                <CalendarCheck className="w-5 h-5 text-[#0FA8A3]" aria-hidden="true" />
                <div>
                  <h2 className="font-bold text-base">Check-In Harian</h2>
                  <p className="text-[11px] text-[#0A3D3A]/65">{formatIndonesianDate(todayStr)}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <label htmlFor="checkin-mood">Perasaan &amp; Energi (1–5)</label>
                  <span className="font-mono tabular-nums text-[#004B47] font-semibold">
                    {moodScore}/5
                  </span>
                </div>
                <input
                  id="checkin-mood"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={moodScore}
                  onChange={(e) => setMoodScore(Number(e.target.value))}
                  className="w-full accent-[#0FA8A3]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <label htmlFor="checkin-sleep">Tidur Semalam</label>
                  <span className="font-mono tabular-nums text-[#004B47] font-semibold">
                    {sleepHours} jam
                  </span>
                </div>
                <input
                  id="checkin-sleep"
                  type="range"
                  min={2}
                  max={12}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full accent-[#0FA8A3]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="checkin-notes" className="font-medium">
                    Catatan Singkat (Opsional)
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[#0A3D3A]/60">
                    {notes.length}/500
                  </span>
                </div>
                <textarea
                  id="checkin-notes"
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mis. lebih tenang setelah napas 4-7-8..."
                  className="w-full p-3 rounded-xl bg-[#DDEEEC]/45 border border-[#004B47]/20 text-xs text-[#0A3D3A]"
                />
              </div>

              <button
                type="submit"
                disabled={savingCheckIn}
                className="w-full h-11 rounded-full bg-[#004B47] text-white text-sm font-medium hover:bg-[#063936] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {savingCheckIn ? 'Menyimpan...' : 'Simpan Check-In Hari Ini'}
              </button>

              {checkInSaved && (
                <p role="status" className="text-xs text-[#0FA8A3] font-medium text-center">
                  Check-in hari ini tersimpan.
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </AppWorkspaceShell>
  );
}

export default function RecoveryPage() {
  return (
    <RequireAuth>
      <RecoveryContent />
    </RequireAuth>
  );
}
