'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Eye,
  LogOut,
  Moon,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserRound,
  UserX,
} from 'lucide-react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppWorkspaceShell } from '@/components/layout/AppWorkspaceShell';
import { NumberBadge } from '@/components/landing/PolpharmaMotifs';
import { ACTIVITY_CONTEXTS, INPUT_RANGES, STORAGE_KEYS } from '@/lib/constants';
import { remoteStorage } from '@/lib/storage';
import type {
  ActivityContext,
  AgeGroup,
  ExerciseFrequency,
  PrimaryGoal,
} from '@/lib/types';
import { clearSessionCache, useRequireAuth } from '@/lib/useSession';

const AGE_GROUPS: readonly AgeGroup[] = ['18-24', '25-34', '35-44', '45+'];
const EXERCISE_OPTIONS: readonly ExerciseFrequency[] = [
  'Jarang',
  '1-2x/minggu',
  '3-4x/minggu',
  '5+x/minggu',
];
const GOAL_OPTIONS: readonly PrimaryGoal[] = [
  'Kelola Stres',
  'Perbaiki Tidur',
  'Fokus Kerja/Kuliah',
  'Kebugaran Jantung',
];

function SettingsContent() {
  const { status, user, signOut } = useRequireAuth();

  const [darkMode, setDarkMode] = useState(false);
  const [showRoi, setShowRoi] = useState(true);
  const [scanCount, setScanCount] = useState(0);
  const [logCount, setLogCount] = useState(0);
  const [confirmDeleteData, setConfirmDeleteData] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit profil kalibrasi fisiologis
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('18-24');
  const [sleepHours, setSleepHours] = useState(7);
  const [caffeineCups, setCaffeineCups] = useState(1);
  const [activityContext, setActivityContext] = useState<ActivityContext>('Kerja/Belajar');
  const [exerciseFreq, setExerciseFreq] = useState<ExerciseFrequency>('1-2x/minggu');
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal>('Kelola Stres');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!user?.profile) return;
    const p = user.profile;
    Promise.resolve().then(() => {
      setAgeGroup(p.age_group);
      setSleepHours(p.baseline_sleep_hours);
      setCaffeineCups(p.baseline_caffeine_cups);
      setActivityContext(p.default_activity_context);
      setExerciseFreq(p.exercise_frequency);
      setPrimaryGoal(p.primary_goal);
    });
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSavingProfile(true);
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
      if (!res.ok) throw new Error('Gagal memperbarui profil kalibrasi.');
      clearSessionCache();
      setStatusMessage('Profil kalibrasi scan berhasil diperbarui.');
      window.setTimeout(() => setStatusMessage(null), 4000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  useEffect(() => {
    Promise.all([remoteStorage.listScans(30), remoteStorage.listLogs()]).then(([scans, logs]) => {
      setScanCount(scans.length);
      setLogCount(logs.length);
      try {
        const roiPref = window.localStorage.getItem(STORAGE_KEYS.showRoi);
        if (roiPref === 'false') setShowRoi(false);
        const themePref = window.localStorage.getItem(STORAGE_KEYS.theme);
        if (themePref === 'dark' || document.documentElement.classList.contains('dark')) {
          setDarkMode(true);
        }
      } catch {
        // Abaikan
      }
    });
  }, []);

  const handleToggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, next ? 'dark' : 'light');
    } catch {
      // Abaikan
    }
  };

  const handleToggleRoi = () => {
    const next = !showRoi;
    setShowRoi(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.showRoi, String(next));
    } catch {
      // Abaikan
    }
  };

  const handleDeleteAllData = async () => {
    setErrorMessage(null);
    try {
      await remoteStorage.deleteAllData();
      setScanCount(0);
      setLogCount(0);
      setConfirmDeleteData(false);
      setStatusMessage('Seluruh riwayat scan, protokol, dan check-in berhasil dihapus.');
      window.setTimeout(() => setStatusMessage(null), 4000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menghapus data.');
    }
  };

  const handleDeleteAccount = async () => {
    setErrorMessage(null);
    setDeletingAccount(true);
    try {
      const res = await fetch('/api/data/me', { method: 'DELETE' });
      if (!res.ok) {
        throw new Error('Gagal menghapus akun. Silakan coba lagi.');
      }
      await signOut();
      setConfirmDeleteAccount(false);
      setStatusMessage('Akun beserta seluruh data terkait telah dihapus.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menghapus akun.');
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <AppWorkspaceShell
      eyebrow="Privasi & Kontrol Data"
      title={
        <>
          Pengaturan{' '}
          <span className="font-editorial italic font-normal text-[#004B47]">
            privasi biometrik
          </span>{' '}
          &amp; preferensi.
        </>
      }
      subtitle="Kendalikan tema tampilan, preferensi pemindai, status akun Anda, serta hapus riwayat data kapan saja."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 animate-[editorialReveal_500ms_cubic-bezier(0.22,1,0.36,1)_both]">
        {/* Open-Canvas Session & Account Column */}
        <section className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-3.5">
            <NumberBadge value="01" />
            <div>
              <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                Status Sesi &amp; Akun
              </h2>
              <p className="text-xs text-[#0A3D3A]/70">
                Riwayat pemindaian tersimpan aman di akun PostgreSQL Anda.
              </p>
            </div>
          </div>

          <div className="py-5 border-y border-[#004B47]/12 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {status === 'authenticated' ? (
                <UserCheck className="w-5 h-5 text-[#0FA8A3]" aria-hidden="true" />
              ) : (
                <UserRound className="w-5 h-5 text-[#004B47]" aria-hidden="true" />
              )}
              <div>
                <div className="text-sm font-semibold text-[#0A3D3A]">
                  {status === 'loading'
                    ? 'Memeriksa sesi...'
                    : status === 'authenticated'
                      ? user?.full_name || 'Pengguna Terdaftar'
                      : 'Belum Masuk'}
                </div>
                <div className="text-xs text-[#0A3D3A]/70">
                  {status === 'authenticated'
                    ? user?.email
                    : 'Silakan masuk untuk mengakses data akun Anda.'}
                </div>
              </div>
            </div>

            {status === 'authenticated' ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="h-10 px-4 rounded-full bg-[#004B47]/[0.08] text-xs font-medium text-[#0A3D3A] inline-flex items-center gap-1.5 hover:bg-[#004B47]/15 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            ) : (
              <Link
                href="/auth"
                className="h-10 px-5 rounded-full bg-[#004B47] text-white text-xs font-medium inline-flex items-center hover:bg-[#063936]"
              >
                Masuk / Daftar
              </Link>
            )}
          </div>

          {/* Privacy Guarantee */}
          <div className="pl-4 py-1 border-l-2 border-[#0FA8A3] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#004B47]">
              <ShieldCheck className="w-4 h-4 text-[#0FA8A3]" aria-hidden="true" />
              <span>Arsitektur Zero-Video-Upload</span>
            </div>
            <p className="text-xs text-[#0A3D3A]/75 leading-relaxed">
              Video kamera tidak pernah diunggah ke server atau disimpan di database. Hanya angka
              metrik agregat (BPM, HRV, dan konteks) yang diproses.
            </p>
          </div>

          {/* Edit Profil Kalibrasi Fisiologis */}
          <form
            onSubmit={handleSaveProfile}
            className="pt-6 border-t border-[#004B47]/12 space-y-4"
          >
            <div>
              <h3 className="font-editorial font-normal text-xl text-[#0A3D3A]">
                Edit Profil Kalibrasi Scan
              </h3>
              <p className="text-xs text-[#0A3D3A]/70">
                Perbarui profil fisiologis dasar kapan saja bila rutinitasmu berubah.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label htmlFor="set-age" className="text-[11px] font-mono uppercase text-[#0A3D3A]/70">
                  Rentang Usia
                </label>
                <select
                  id="set-age"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                  className="w-full h-10 px-3 rounded-xl bg-transparent border border-[#004B47]/20 text-xs text-[#0A3D3A]"
                >
                  {AGE_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g} thn
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="set-ex" className="text-[11px] font-mono uppercase text-[#0A3D3A]/70">
                  Olahraga
                </label>
                <select
                  id="set-ex"
                  value={exerciseFreq}
                  onChange={(e) => setExerciseFreq(e.target.value as ExerciseFrequency)}
                  className="w-full h-10 px-3 rounded-xl bg-transparent border border-[#004B47]/20 text-xs text-[#0A3D3A]"
                >
                  {EXERCISE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="set-ctx" className="text-[11px] font-mono uppercase text-[#0A3D3A]/70">
                  Aktivitas Default
                </label>
                <select
                  id="set-ctx"
                  value={activityContext}
                  onChange={(e) => setActivityContext(e.target.value as ActivityContext)}
                  className="w-full h-10 px-3 rounded-xl bg-transparent border border-[#004B47]/20 text-xs text-[#0A3D3A]"
                >
                  {ACTIVITY_CONTEXTS.map((ctx) => (
                    <option key={ctx} value={ctx}>
                      {ctx}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="set-goal" className="text-[11px] font-mono uppercase text-[#0A3D3A]/70">
                  Fokus Utama
                </label>
                <select
                  id="set-goal"
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value as PrimaryGoal)}
                  className="w-full h-10 px-3 rounded-xl bg-transparent border border-[#004B47]/20 text-xs text-[#0A3D3A]"
                >
                  {GOAL_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="set-sleep">Tidur Dasar</label>
                  <span className="font-mono font-semibold text-[#004B47]">{sleepHours} jam</span>
                </div>
                <input
                  id="set-sleep"
                  type="range"
                  min={INPUT_RANGES.sleep_hours.min}
                  max={INPUT_RANGES.sleep_hours.max}
                  step={INPUT_RANGES.sleep_hours.step}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full accent-[#0FA8A3]"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="set-caf">Kafein Dasar</label>
                  <span className="font-mono font-semibold text-[#004B47]">{caffeineCups} cangkir</span>
                </div>
                <input
                  id="set-caf"
                  type="range"
                  min={INPUT_RANGES.caffeine_cups.min}
                  max={INPUT_RANGES.caffeine_cups.max}
                  step={INPUT_RANGES.caffeine_cups.step}
                  value={caffeineCups}
                  onChange={(e) => setCaffeineCups(Number(e.target.value))}
                  className="w-full accent-[#0FA8A3]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="h-10 px-5 rounded-full bg-[#004B47] text-white text-xs font-semibold hover:bg-[#063936] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan Kalibrasi'}
            </button>
          </form>
        </section>

        {/* Open-Canvas Preferences & Data Control Column */}
        <section className="lg:col-span-6 lg:border-l lg:border-[#004B47]/12 lg:pl-10 space-y-6">
          <div className="flex items-center gap-3.5">
            <NumberBadge value="02" />
            <div>
              <h2 className="font-editorial font-normal text-2xl sm:text-3xl text-[#0A3D3A]">
                Preferensi Tampilan &amp; Data
              </h2>
              <p className="text-xs text-[#0A3D3A]/70">
                Pengaturan Mode Malam, overlay kamera, dan kontrol penghapusan data.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#004B47]/12 border-y border-[#004B47]/12">
            {/* Dark Mode Toggle */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Moon className="w-5 h-5 text-[#004B47] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-[#0A3D3A]">
                    Mode Malam (Obsidian Deep)
                  </div>
                  <p className="text-xs text-[#0A3D3A]/70">
                    Aktifkan tema gelap di seluruh Workspace dan Landing Page.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                aria-label="Toggle Mode Malam"
                onClick={handleToggleDarkMode}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
                  darkMode ? 'bg-[#0FA8A3]' : 'bg-[#004B47]/25'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    darkMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* ROI Overlay Toggle */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Eye className="w-5 h-5 text-[#0FA8A3] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-[#0A3D3A]">
                    Tampilkan Panduan ROI Face Mesh
                  </div>
                  <p className="text-xs text-[#0A3D3A]/70">
                    Menampilkan bingkai area dahi dan pipi saat menggunakan kamera di PulseCam.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showRoi}
                aria-label="Toggle Panduan ROI Face Mesh"
                onClick={handleToggleRoi}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
                  showRoi ? 'bg-[#0FA8A3]' : 'bg-[#004B47]/25'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    showRoi ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Data Summary + Delete Data / Account */}
          <div className="pt-2 border-t border-[#004B47]/10 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#0A3D3A]/75">Data tersimpan di akunmu:</span>
              <span className="font-mono font-semibold text-[#004B47] tabular-nums">
                {scanCount} scan · {logCount} check-in
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteData(true);
                  setConfirmDeleteAccount(false);
                }}
                className="h-10 px-5 rounded-full border border-[#FF5A52]/50 text-[#991B1B] bg-[#FF5A52]/10 text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#FF5A52]/20 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Hapus Semua Data Saya</span>
              </button>

              {status === 'authenticated' && (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteAccount(true);
                    setConfirmDeleteData(false);
                  }}
                  className="h-10 px-5 rounded-full border border-[#991B1B]/30 text-[#991B1B] bg-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#FF5A52]/10 cursor-pointer"
                >
                  <UserX className="w-4 h-4" aria-hidden="true" />
                  <span>Hapus Akun</span>
                </button>
              )}
            </div>

            {confirmDeleteData && (
              <div className="p-4 rounded-2xl bg-[#FF5A52]/10 border border-[#FF5A52]/35 space-y-3">
                <p className="text-xs font-medium text-[#991B1B]">
                  Yakin ingin menghapus seluruh riwayat scan, protokol pemulihan, dan check-in?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDeleteAllData()}
                    className="h-9 px-4 rounded-full bg-[#FF5A52] text-white text-xs font-semibold cursor-pointer"
                  >
                    Ya, Hapus Semua Data
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteData(false)}
                    className="h-9 px-4 rounded-full bg-white border border-[#004B47]/20 text-xs font-medium text-[#0A3D3A] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {confirmDeleteAccount && (
              <div className="p-4 rounded-2xl bg-[#FF5A52]/10 border border-[#FF5A52]/35 space-y-3">
                <p className="text-xs font-medium text-[#991B1B]">
                  Tindakan ini permanen: akun dan seluruh data biometrik di server akan dihapus.
                  Lanjutkan?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={deletingAccount}
                    onClick={() => void handleDeleteAccount()}
                    className="h-9 px-4 rounded-full bg-[#FF5A52] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {deletingAccount ? 'Menghapus...' : 'Ya, Hapus Akun Permanen'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAccount(false)}
                    className="h-9 px-4 rounded-full bg-white border border-[#004B47]/20 text-xs font-medium text-[#0A3D3A] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {statusMessage && (
              <p
                role="status"
                className="text-xs text-[#0FA8A3] font-medium flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{statusMessage}</span>
              </p>
            )}

            {errorMessage && (
              <p role="alert" className="text-xs text-[#991B1B] font-medium">
                {errorMessage}
              </p>
            )}
          </div>
        </section>
      </div>
    </AppWorkspaceShell>
  );
}

export default function SettingsPage() {
  return (
    <RequireAuth>
      <SettingsContent />
    </RequireAuth>
  );
}
