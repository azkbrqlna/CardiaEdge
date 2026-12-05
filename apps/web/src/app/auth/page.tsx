'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { Eyebrow, HairlineRule } from '@/components/landing/PolpharmaMotifs';
import {
  AuthRequestError,
  login,
  register,
  safeInternalPath,
  type AuthRequestError as AuthError,
} from '@/lib/auth';
import { applyDarkTheme, syncDarkTheme } from '@/lib/theme';
import type { SessionUser } from '@/lib/types';
import { primeSessionCache, useSession } from '@/lib/useSession';

type Tab = 'login' | 'register';

const SESSION_EXPIRED_MESSAGE =
  'Silakan masuk ke akun atau daftar terlebih dahulu untuk mengakses pemindai, dashboard, dan protokol pemulihan CardiaEdge.';

function Feedback({ tone, children }: { tone: 'error' | 'success'; children: React.ReactNode }) {
  const isError = tone === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`p-3.5 rounded-2xl text-xs flex items-start gap-3 border transition-colors ${
        isError
          ? 'bg-[#FF5A52]/10 border-[#FF5A52]/30 text-[#991B1B] dark:text-[#FCA5A5]'
          : 'bg-[#0FA8A3]/12 border-[#0FA8A3]/35 text-[#0A3D3A] dark:text-[#DDEEEC]'
      }`}
    >
      <Icon
        className={`w-4 h-4 shrink-0 mt-0.5 ${isError ? 'text-[#FF5A52]' : 'text-[#0FA8A3]'}`}
        aria-hidden="true"
      />
      <span className="leading-relaxed font-medium">{children}</span>
    </div>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  type: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
  icon: React.ReactNode;
  hint?: string;
  trailing?: React.ReactNode;
  disabled?: boolean;
}

function TextField({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  icon,
  hint,
  trailing,
  disabled,
}: TextFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[#0A3D3A]/80 block"
      >
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#004B47]/55 dark:text-[#A1A1AA] pointer-events-none">
          {icon}
        </span>
        <input
          id={id}
          type={type}
          required
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`w-full h-11 pl-10 ${
            trailing ? 'pr-11' : 'pr-4'
          } rounded-xl border border-[#004B47]/15 bg-white text-sm text-[#0A3D3A] placeholder:text-[#0A3D3A]/40 focus:outline-none focus:ring-2 focus:ring-[#0FA8A3] focus:border-transparent transition-all disabled:opacity-60`}
        />
        {trailing && <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-[11px] text-[#0A3D3A]/65 leading-tight">
          {hint}
        </p>
      )}
    </div>
  );
}

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeInternalPath(searchParams.get('next') ?? searchParams.get('redirect'));
  const { status, user } = useSession();
  const redirectTimerRef = useRef<number | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      setDarkMode(syncDarkTheme());
    });
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    applyDarkTheme(next);
  };

  const fieldIds = {
    loginEmail: useId(),
    loginPassword: useId(),
    registerName: useId(),
    registerEmail: useId(),
    registerPassword: useId(),
    registerConfirm: useId(),
  };

  const reason = searchParams.get('reason');
  const initialReasonMsg =
    reason === 'required' || reason === 'expired' ? SESSION_EXPIRED_MESSAGE : null;

  const [tab, setTab] = useState<Tab>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialReasonMsg);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const switchTab = (target: Tab) => {
    setTab(target);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Harap lengkapi alamat email dan kata sandi Anda.');
      return;
    }

    setIsLoading(true);
    try {
      const sessionUser = await login({ email: email.trim().toLowerCase(), password });
      primeSessionCache(sessionUser);
      const target = sessionUser.onboarding_completed === false ? '/onboarding' : nextPath;
      setSuccessMsg(`Selamat datang kembali, ${sessionUser.full_name}. Mengarahkan…`);
      redirectTimerRef.current = window.setTimeout(() => {
        router.replace(target);
      }, 280);
    } catch (error) {
      setErrorMsg(toMessage(error, 'Gagal masuk. Periksa kembali email dan kata sandi Anda.'));
      setIsLoading(false);
    }
  };

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMsg('Harap isi semua kolom formulir pendaftaran.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Kata sandi minimal 8 karakter agar akun terlindungi.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi belum cocok.');
      return;
    }

    setIsLoading(true);
    try {
      const sessionUser = await register({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      primeSessionCache(sessionUser);
      setSuccessMsg(`Akun ${sessionUser.full_name} berhasil dibuat. Menyiapkan kalibrasi awal…`);
      redirectTimerRef.current = window.setTimeout(() => {
        router.replace('/onboarding');
      }, 280);
    } catch (error) {
      setErrorMsg(toMessage(error, 'Pendaftaran gagal. Silakan coba sesaat lagi.'));
      setIsLoading(false);
    }
  };

  const renderPasswordToggle = (
    id: string,
    visible: boolean,
    onToggle: () => void,
    labelShown: string,
    labelHidden: string,
  ) => (
    <button
      type="button"
      onClick={onToggle}
      className="text-[#004B47]/60 hover:text-[#004B47] dark:text-[#A1A1AA] dark:hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
      aria-label={visible ? labelShown : labelHidden}
      aria-pressed={visible}
      aria-controls={id}
    >
      {visible ? (
        <EyeOff className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Eye className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );

  if (status === 'loading') {
    return (
      <div className="w-full min-h-screen flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/70 gap-2 bg-[#E8F3F1]">
        <Loader2 className="w-4 h-4 animate-spin text-[#0FA8A3]" />
        <span>Menghubungkan sesi…</span>
      </div>
    );
  }

  if (status === 'authenticated' && user) {
    const dest = user.onboarding_completed === false ? '/onboarding' : nextPath;
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#E8F3F1]">
        <SignedInCard user={user} nextPath={dest} />
      </div>
    );
  }

  return (
    <div className="h-screen h-dvh w-full overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-[#E8F3F1] text-[#0A3D3A]">
      {/* Left Column: Editorial Deep Teal Visual Showcase (fixed, no scroll) */}
      <aside className="hidden lg:flex lg:col-span-5 relative bg-[#004B47] text-white p-10 lg:p-12 flex-col justify-between overflow-hidden h-full">
        {/* Background Editorial Photo + Deep Teal Gradient */}
        <div aria-hidden="true" className="absolute inset-0">
          <Image
            src="/hero/rppg-optics.jpg"
            alt=""
            fill
            quality={90}
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover object-center opacity-40"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 95, 90, 0.72) 0%, rgba(0, 75, 71, 0.90) 62%, rgba(0, 58, 55, 0.97) 100%)',
            }}
          />
          <div className="pointer-events-none absolute -top-28 -right-24 w-72 h-72 rounded-full border border-white/15 bg-[#0FA8A3]/10" />
        </div>

        {/* Top Brand + Back Link */}
        <div className="relative z-10 flex flex-col items-start gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="relative w-8 h-8 flex items-center justify-center">
              <span aria-hidden="true" className="absolute inset-0 rounded-[9px] border border-white/45" />
              <span aria-hidden="true" className="w-3 h-3 rounded-full bg-[#0FA8A3]" />
            </span>
            <span className="font-sans font-bold text-sm tracking-[-0.02em]">CARDIAEDGE</span>
          </Link>

          <Link
            href="/"
            className="h-9 px-3.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-[#DDEEEC] hover:bg-white/20 hover:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Center Editorial Headline */}
        <div className="relative z-10 my-10 lg:my-auto space-y-5 max-w-md animate-[editorialReveal_600ms_cubic-bezier(0.22,1,0.36,1)_both]">
          <Eyebrow light>PulseCam rPPG · Zero-Video-Upload</Eyebrow>
          <h2
            className="font-editorial font-normal leading-[1.06] tracking-[-0.02em] text-white"
            style={{ fontSize: 'clamp(2rem, 3.2vw, 3rem)' }}
          >
            Kenali ritme jantung &amp;{' '}
            <span className="italic text-[#DDEEEC]">keseimbangan otonom</span> dalam 20 detik.
          </h2>
          <p className="text-sm text-[#DDEEEC]/80 leading-relaxed">
            Video wajah selalu diproses 100% secara lokal di browser. Hanya angka HRV dan riwayat
            pemulihan yang tersimpan di akunmu.
          </p>
        </div>

        {/* Bottom Metric Strip */}
        <div className="relative z-10 space-y-4">
          <HairlineRule dark />
          <div className="grid grid-cols-3 gap-4 pt-1">
            <div>
              <div className="font-editorial text-xl sm:text-2xl text-white">20 dtk</div>
              <div className="text-[11px] text-[#DDEEEC]/70">Scan Kamera</div>
            </div>
            <div>
              <div className="font-editorial text-xl sm:text-2xl text-white">0 KB</div>
              <div className="text-[11px] text-[#DDEEEC]/70">Video Diunggah</div>
            </div>
            <div>
              <div className="font-editorial text-xl sm:text-2xl text-white">4 Profil</div>
              <div className="text-[11px] text-[#DDEEEC]/70">Klaster Otonom</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column: Soft Mint Canvas (only this pane scrolls if needed) */}
      <main className="lg:col-span-7 h-full overflow-y-auto px-6 sm:px-10 lg:px-14 py-6 sm:py-8 flex flex-col justify-between">
        {/* Mobile Brand + Theme + Back Row */}
        <div className="flex lg:hidden items-center justify-between gap-3 pb-4 shrink-0">
          <Link href="/" className="inline-flex items-center gap-2 text-[#004B47]">
            <span className="relative w-7 h-7 flex items-center justify-center">
              <span aria-hidden="true" className="absolute inset-0 rounded-[8px] border border-[#004B47]/35 dark:border-white/25" />
              <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#0FA8A3]" />
            </span>
            <span className="font-sans font-bold text-sm tracking-[-0.02em]">CARDIAEDGE</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="h-9 w-9 rounded-full bg-white/80 border border-[#004B47]/15 text-[#0A3D3A] inline-flex items-center justify-center cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-[#2DD4BF]" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <Link
              href="/"
              className="h-9 px-3.5 rounded-full bg-white/80 border border-[#004B47]/15 text-xs font-medium text-[#0A3D3A] inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>

        {/* Desktop Theme Toggle Row */}
        <div className="hidden lg:flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="h-9 px-3.5 rounded-full bg-white/80 border border-[#004B47]/15 text-xs font-medium text-[#0A3D3A] inline-flex items-center gap-1.5 hover:bg-white transition-colors cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#2DD4BF]" aria-hidden="true" />
                <span>Mode Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mode Malam</span>
              </>
            )}
          </button>
        </div>

        {/* Auth Form Container (tanpa card putih & tanpa border) */}
        <div className="w-full max-w-md mx-auto my-auto py-4 space-y-6 animate-[editorialReveal_650ms_cubic-bezier(0.22,1,0.36,1)_100ms_both]">
          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Pilih mode autentikasi"
            className="grid grid-cols-2 p-1 rounded-full bg-[#D5E7E4]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => switchTab('login')}
              className={`h-10 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'login'
                  ? 'bg-[#004B47] text-white dark:bg-[#2DD4BF] dark:text-[#0E1013]'
                  : 'text-[#0A3D3A]/75 hover:text-[#0A3D3A]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => switchTab('register')}
              className={`h-10 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'register'
                  ? 'bg-[#004B47] text-white dark:bg-[#2DD4BF] dark:text-[#0E1013]'
                  : 'text-[#0A3D3A]/75 hover:text-[#0A3D3A]'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-editorial font-normal text-3xl sm:text-4xl leading-[1.08] tracking-[-0.02em] text-[#0A3D3A]">
              {tab === 'login' ? 'Masuk ke Workspace' : 'Buat Akun Baru'}
            </h1>
            <p className="text-xs text-[#0A3D3A]/75 leading-relaxed">
              {tab === 'login'
                ? 'Lanjutkan pemantauan denyut jantung, HRV, dan protokol pemulihan harianmu.'
                : 'Setelah mendaftar, kamu akan mengisi 6 pertanyaan kalibrasi singkat satu kali saja.'}
            </p>
          </div>

          {/* Feedback Banner */}
          <div aria-live="polite" className="space-y-2 empty:hidden">
            {errorMsg && <Feedback tone="error">{errorMsg}</Feedback>}
            {successMsg && <Feedback tone="success">{successMsg}</Feedback>}
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <TextField
                id={fieldIds.loginEmail}
                label="Alamat Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="nama@email.com"
                autoComplete="email"
                disabled={isLoading}
                icon={<Mail className="w-4 h-4" aria-hidden="true" />}
              />
              <TextField
                id={fieldIds.loginPassword}
                label="Kata Sandi"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={setPassword}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                disabled={isLoading}
                icon={<Lock className="w-4 h-4" aria-hidden="true" />}
                trailing={renderPasswordToggle(
                  fieldIds.loginPassword,
                  showPassword,
                  () => setShowPassword((visible) => !visible),
                  'Sembunyikan kata sandi',
                  'Tampilkan kata sandi',
                )}
              />

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="w-full h-12 px-6 rounded-full bg-[#FF5A52] hover:brightness-105 disabled:opacity-60 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                >
                  <span>{isLoading ? 'Memeriksa…' : 'Masuk ke Dashboard'}</span>
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
              <TextField
                id={fieldIds.registerName}
                label="Nama Lengkap"
                type="text"
                value={fullName}
                onChange={setFullName}
                placeholder="Nama lengkap Anda"
                autoComplete="name"
                disabled={isLoading}
                icon={<User className="w-4 h-4" aria-hidden="true" />}
              />
              <TextField
                id={fieldIds.registerEmail}
                label="Alamat Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="nama@email.com"
                autoComplete="email"
                disabled={isLoading}
                icon={<Mail className="w-4 h-4" aria-hidden="true" />}
              />
              <TextField
                id={fieldIds.registerPassword}
                label="Kata Sandi"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={setPassword}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                disabled={isLoading}
                icon={<Lock className="w-4 h-4" aria-hidden="true" />}
                trailing={renderPasswordToggle(
                  fieldIds.registerPassword,
                  showPassword,
                  () => setShowPassword((visible) => !visible),
                  'Sembunyikan kata sandi',
                  'Tampilkan kata sandi',
                )}
              />
              <TextField
                id={fieldIds.registerConfirm}
                label="Konfirmasi Kata Sandi"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
                disabled={isLoading}
                icon={<Lock className="w-4 h-4" aria-hidden="true" />}
                trailing={renderPasswordToggle(
                  fieldIds.registerConfirm,
                  showConfirmPassword,
                  () => setShowConfirmPassword((visible) => !visible),
                  'Sembunyikan konfirmasi kata sandi',
                  'Tampilkan konfirmasi kata sandi',
                )}
              />

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="w-full h-12 px-6 rounded-full bg-[#FF5A52] hover:brightness-105 disabled:opacity-60 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                >
                  <span>{isLoading ? 'Mendaftarkan…' : 'Daftar & Lanjut Kalibrasi'}</span>
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer Disclaimer */}
        <div className="flex items-center justify-center lg:justify-between gap-3 text-[11px] text-[#0A3D3A]/65 pt-4 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0FA8A3]" aria-hidden="true" />
            <span>Skrining kebugaran berbasis rPPG, bukan diagnosis medis.</span>
          </span>
          <span className="hidden sm:inline font-mono">CardiaEdge · 2026</span>
        </div>
      </main>
    </div>
  );
}

function SignedInCard({ user, nextPath }: { user: SessionUser; nextPath: string }) {
  return (
    <div className="max-w-md w-full mx-auto bg-white border border-[#004B47]/15 rounded-3xl p-8 space-y-6 text-center shadow-xs">
      <div className="w-14 h-14 rounded-2xl bg-[#E8F3F1] text-[#0FA8A3] flex items-center justify-center mx-auto border border-[#0FA8A3]/30">
        <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h1 className="font-editorial font-normal text-3xl text-[#0A3D3A]">Sesi Sudah Aktif</h1>
        <p className="text-xs text-[#0A3D3A]/75 break-words leading-relaxed">
          Masuk sebagai <strong className="text-[#0A3D3A]">{user.full_name}</strong> ({user.email}).
        </p>
      </div>
      <Link
        href={nextPath}
        className="inline-flex items-center justify-center gap-2 w-full h-12 px-6 rounded-full bg-[#FF5A52] text-white font-semibold text-sm transition-all hover:brightness-105 active:scale-[0.98]"
      >
        <span>Lanjutkan ke Workspace</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function toMessage(error: unknown, fallback: string): string {
  if (error instanceof AuthRequestError || (error as AuthError | undefined)?.status) {
    return (error as Error).message || fallback;
  }
  return fallback;
}

export default function AuthPage() {
  return (
    <div className="workspace-shell h-screen h-dvh w-full overflow-hidden bg-[#E8F3F1] text-[#0A3D3A] selection:bg-[#004B47] selection:text-white transition-colors duration-300">
      <React.Suspense
        fallback={
          <div className="w-full min-h-screen flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#0A3D3A]/70 gap-2 bg-[#E8F3F1]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0FA8A3]" />
            <span>Memuat autentikasi…</span>
          </div>
        }
      >
        <AuthContent />
      </React.Suspense>
    </div>
  );
}
