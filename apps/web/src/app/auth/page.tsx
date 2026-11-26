'use client';

import React, { useId, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  ShieldCheck,
  Yen,
  Repeat,
  User,
  Mail,
  Lock,
  Play,
  Loader2,
} from 'lucide-react';
import {
  AuthRequestError,
  login,
  register,
  rememberGuestMode,
  safeInternalPath,
  type AuthRequestError as AuthError,
} from '@/lib/auth';
import { useSession } from '@/lib/useSession';
import type { SessionUser } from '@/lib/types';

type Tab = 'login' | 'register';

const SESSION_EXPIRED_MESSAGE =
  'Sesi Anda sudah tidak aktif. Silakan masuk kembali, atau lanjutkan sebagai Tamu tanpa akun.';

function Feedback({ tone, children }: { tone: 'error' | 'success'; children: React.ReactNode }) {
  const isError = tone === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`p-3.5 rounded-xl text-xs flex items-start gap-3 border transition-colors ${
        isError
          ? 'bg-[var(--accent)]/10 border-[var(--accent)]/30 text-[var(--ink)]'
          : 'bg-[var(--primary)]/10 border-[var(--primary)]/30 text-[var(--ink)]'
      }`}
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${isError ? 'text-[var(--accent)]' : 'text-[var(--primary)]'}`} aria-hidden="true" />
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
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-[var(--ink)] block">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] pointer-events-none">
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
          className="w-full pl-10 pr-10 py-3 rounded-xl border hairline-border bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:opacity-60"
        />
        {trailing && (
          <button
            type="button"
            onClick={() => { }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-lg transition-colors"
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
          </button>
        )}
        {!trailing && (
          <button
            type="button"
            onClick={() => { setShowPassword((visible) => !visible); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-lg transition-colors"
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
          </button>
        )}
        {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-[11px] text-[var(--ink-muted)] leading-tight">
          {hint}
        </p>
      )}
    </div>
  );
}

function LoyaltyMessage({ user }: { user?: SessionUser }) {
  return (
    <div className="flex items-start gap-3 text-xs text-[var(--ink-muted)]">
      <span className="shrink-0 mt-0.5">
        <ShieldCheck className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
      </span>
      <span>
        Saldo QR dan dana ojek Anda aman — login hanya untuk verifikasi identitas, bukan akses dana.
      </span>
    </div>
  );
}

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeInternalPath(searchParams.get('next') ?? searchParams.get('redirect'));
  const { status, user } = useSession();

  const fieldIds = {
    loginEmail: useId(),
    loginPassword: useId(),
    registerName: useId(),
    registerEmail: useId(),
    registerPassword: useId(),
    registerConfirm: useId(),
  };

  const reason = searchParams.get('reason');
  const initialErrorMsg = reason === 'required' || reason === 'expired' ? SESSION_EXPIRED_MESSAGE : null;

  const [tab, setTab] = useState<Tab>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialErrorMsg);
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

  const finishRedirect = (message: string) => {
    setSuccessMsg(message);
    router.replace(nextPath);
    router.refresh();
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
      finishRedirect(`Selamat datang kembali, ${sessionUser.full_name}. Mengarahkan…`);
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
      finishRedirect(`Akun ${sessionUser.full_name} berhasil dibuat. Mengarahkan…`);
    } catch (error) {
      setErrorMsg(toMessage(error, 'Pendaftaran gagal. Silakan coba sesaat lagi.'));
      setIsLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    rememberGuestMode();
    router.replace(nextPath);
    router.refresh();
  };

  if (status === 'loading') {
    return (
      <div className="text-center py-2">
        <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--ink-muted)]">Memeriksa sesi…</span>
        <div className="mt-2 w-32 h-0.5 bg-[var(--hairline)] rounded-full overflow-hidden">
          <div className="h-full w-1/2 bg-[var(--primary)] animate-pulse rounded-full" />
        </div>
      </div>
    );
  }

  if (status === 'authenticated' && user) {
    return (
      <div className="text-center">
        <h1 className="text-xl font-bold text-[var(--ink)] mb-2">Anda sudah masuk</h1>
        <p className="text-sm text-[var(--ink-muted)] mb-4">
          {user.full_name} &middot; {user.email}
        </p>
        <Link
          href={nextPath}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--primary)]/30 bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg)] transition-colors"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>Lanjutkan</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto w-full">
      <div className="bg-[var(--surface)] border hairline-border rounded-2xl mb-5 p-5">
        <div className="flex items-start gap-4">
          <HeartPulse className="w-5 h-5 text-[var(--primary)] text-soft mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--ink)]">Selamat Datang, {user?.full_name || 'Pengunjung'}</h2>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              Verifikasi identitas untuk memastikan keamanan data biometrik — scan monitor Anda hanya di browser ini.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[var(--surface)] border hairline-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="font-mono uppercase text-[var(--ink-muted)] text-xs font-semibold">
            {tab === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
          </div>
        </div>

        <div aria-live="polite" className="space-y-3 empty:hidden">
          {errorMsg && <Feedback tone="error">{errorMsg}</Feedback>}
          {successMsg && <Feedback tone="success">{successMsg}</Feedback>}
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-3.5" noValidate>
            <TextField
              id={fieldIds.loginEmail}
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="yangdigunakan@gmail.com"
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
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={isLoading}
              icon={<Lock className="w-4 h-4" aria-hidden="true" />}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-lg transition-colors"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                  aria-controls={fieldIds.loginPassword}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              }
            />
            <div className="flex items-center justify-between pt-1">
              <Link href="/forgot-password" className="text-xs font-semibold text-[var(--accent)] hover:underline">
                Lupa kata sandi?
              </Link>
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] px-3 py-1 rounded-lg border border-[var(--hairline)] hover:bg-[var(--bg)] transition-colors"
              >
                Tampilkan kata sandi
              </button>
              <div />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-11 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/90 disabled:opacity-60 text-[var(--on-accent)] font-semibold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
            >
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{isLoading ? 'Memverifikasi…' : 'Masuk'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
            <TextField
              id={fieldIds.registerName}
              label="Nama Lengkap"
              type="text"
              value={fullName}
              onChange={setFullName}
              placeholder="Nama Anda"
              autoComplete="name"
              disabled={isLoading}
              icon={<User className="w-4 h-4" aria-hidden="true" />}
            />
            <TextField
              id={fieldIds.registerEmail}
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="yangdigunakan@gmail.com"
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
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1.5 rounded-lg transition-colors"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                  aria-controls={fieldIds.registerPassword}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              }
            />
            <TextField
              id={fieldIds.registerConfirm}
              label="Konfirmasi Kata Sandi"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Ulangi kata sandi"
              autoComplete="new-password"
              disabled={isLoading}
              icon={<Lock className="w-4 h-4" aria-hidden="true" />}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-11 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/90 disabled:opacity-60 text-[var(--on-accent)] font-semibold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
            >
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{isLoading ? 'Mendaftarkan…' : 'Daftar'}</span>
            </button>
          </form>
        )}

        <div className="relative flex items-center justify-center py-2 mt-2 mb-3">
          <div className="border-t hairline-border w-full" />
          <span className="bg-[var(--surface)] px-3 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] absolute">
            atau
          </span>
        </div>

        <button
          type="button"
          onClick={handleContinueAsGuest}
          className="w-full min-h-11 py-3 rounded-xl border border-[var(--primary)]/30 bg-[var(--surface)] text-xs font-semibold uppercase tracking-wider text-[var(--ink)] hover:border-[var(--primary)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <ShieldCheck className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <span>Lanjut sebagai Tamu</span>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function toMessage(error: unknown, fallback: string): string {
  if (error instanceof AuthRequestError || (error as AuthError)?.status !== undefined) {
    return (error as Error).message || fallback;
  }
  return fallback;
}

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between">
      <header className="border-b hairline-border bg-[var(--surface)]/90 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border hairline-border bg-[var(--surface)] flex items-center justify-center text-[var(--ink)] group-hover:bg-[var(--bg)] transition-colors">
              <HeartPulse className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
            </div>
            <span className="font-display font-extrabold text-lg tracking-tight text-[var(--ink)]">
              detoxin
            </span>
            <span className="text-[var(--ink-muted)] text-xs font-mono uppercase tracking-wider accent-underline">
              <small>tagihan · sisa limit</small>
            </span>
          </Link>

        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
        <div className="w-full bg-[var(--surface)] border hairline-border rounded-3xl flex flex-col md:flex-row lg:flex-row items-center shadow-sm">
          <div className="md:w-7/12 lg:w-7/12 p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--ink-muted)] bg-[var(--hairline)] px-2 py-1 rounded-full rounded-r-sm border hairline-border">
                log masuk
              </span>
              <h1 className="font-display font-extrabold text-3xl uppercase tracking-tight text-[var(--ink)]">
                Masuk / Daftar
              </h1>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Masuk untuk melihat riwayat scan biometrik Anda atau buat akun baru untuk mulai memantau kesehatan jantung Anda.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] rounded-xl bg-[var(--bg)]/50 px-4 py-3 border hairline-border">
                <div className="flex items-center gap-2">
                  <Play className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span className="font-semibold">Scan jantung kamu</span>
                </div>
                <span className="text-[11px] font-mono">
                  To 🫂 — detak jantung Anda aman
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] rounded-xl bg-[var(--bg)]/50 px-4 py-3 border hairline-border">
                <div className="flex items-center gap-2">
                  <Repeat className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span className="font-semibold">Scanned by {user?.full_name || 'Pengunjung'}</span>
                </div>
                <span className="text-[11px] font-mono">
                  ⚡ <small>scan monitor</small>
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-xs text-[var(--ink-muted)] uppercase tracking-wider font-semibold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                Detail Akun
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs text-[var(--ink-muted)] rounded-xl bg-[var(--bg)]/50 p-4 border hairline-border">
                <div className="flex items-center justify-between rounded-lg">
                  <span className="font-semibold">email</span>
                  <span className="font-mono">yangdigunakan@gmail.com</span>
                </div>
                <div className="flex items-center justify-between rounded-lg">
                  <span className="font-semibold">password</span>
                  <span className="font-mono">••••••••</span>
                </div>
                <div className="flex items-center justify-between rounded-lg col-span-2">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Yen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    saldo
                  </span>
                  <span className="font-mono">IDR 0</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t hairline-border flex items-start gap-3 text-xs text-[var(--ink-muted)]">
              <Repeat className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <p className="leading-relaxed">
                <span className="font-semibold">Catatan:</span> Telur tidak boleh diawetkan. File-file yang berisi data biometrik hanya disimpan di browser ini. Jika Anda tersambung ke internet, kirim hanya data yang diperlukan.
              </p>
            </div>
            <div className="pt-3 border-t hairline-border flex items-start gap-3 text-xs text-[var(--ink-muted)]">
              <Repeat className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <p className="leading-relaxed">
                <span className="font-semibold">Hiburan clan:</span> Semakin besar file yang disimpan di browser, semakin besar risiko keamanan. Kirim hanya yang diperlukan.
              </p>
            </div>
          </div>
        </div>

        <div className="hidden md:block md:w-5/12 lg:w-5/12 bg-[var(--surface)] border-l hairline-border rounded-r-3xl p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="space-y-4">
            <div className="space-y-3">
              <span className="text-screen-xs font-semibold text-[var(--ink-muted)] bg-[var(--bg)] px-3 py-2 rounded-full border hairline-border inline-block">
                ⚡ Dashboard
              </span>
              <h2 className="font-display font-extrabold text-2xl uppercase tracking-tight text-[var(--ink)]">
                Scan Monitor Detak Jantung
              </h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Pantau denyut jantung dan keseimbangan saraf otonom tanpa smartwatch. Video wajah selalu diproses 100% di perangkatmu.
              </p>
              <div className="flex items-start gap-2.5 pt-2">
                <span className="text-[10px] font-mono opacity-75 block pt-0.5">
                  Techcomfest 2027 · SDG 3
                </span>
                <span className="text-[10px] font-mono opacity-75 block">
                  detak❤ — scan biometrik Anda hanya di browser ini
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-xs text-[var(--ink-muted)] uppercase tracking-wider font-semibold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                Detail Akun
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs text-[var(--ink-muted)] rounded-xl bg-[var(--bg)]/50 p-4 border hairline-border">
                <div className="flex items-center justify-between rounded-lg">
                  <span className="font-semibold">email</span>
                  <span className="font-mono">yangdigunakan@gmail.com</span>
                </div>
                <div className="flex items-center justify-between rounded-lg">
                  <span className="font-semibold">password</span>
                  <span className="font-mono">••••••••</span>
                </div>
                <div className="flex items-center justify-between rounded-lg col-span-2">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Yen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    saldo
                  </span>
                  <span className="font-mono">IDR 0</span>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t hairline-border flex items-start gap-3 text-xs text-[var(--ink-muted)]">
              <div>
                <p className="mb-2">VPS Instalasi</p>
                <ul className="space-y-2 text-[11px] font-mono text-[color-mix(in_srgb,currentColor_10%,white)]" style={{color: 'rgba(0,0,0,0.6)'}}>
                  <li className="flex items-start gap-2">
                    <span className="shrink-0 mt-0.5 w-4 h-4 rounded-full bg-[var(--accent)] flex items-center justify-center text-[11px] font-bold text-white">1</span>
                    <span>nginx — proxy (gina + cert)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="shrink-0 mt-0.5 w-4 h-4 rounded-full bg-[var(--accent)] flex items-center justify-center text-[11px] font-bold text-white">2</span>
                    <span>fastapi · asset yang sampai ke user</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="shrink-0 mt-0.5 w-4 h-4 rounded-full bg-[var(--accent)] flex items-center justify-center text-[11px] font-bold text-white">3</span>
                    <span>pm2 · postgres (redis)</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-full bg-[var(--primary)] p-6.5 text-white shadow-md">
            <div className="flex items-center justify-center h-14 w-14 rounded-full bg-white/20 mb-4">
              <span className="font-mono text-xl uppercase font-semibold text-white">♥</span>
            </div>
            <h3 className="font-display font-extrabold text-xl uppercase tracking-tight text-white mb-1">
              Rootkey / Scan
            </h3>
            <p className="text-sm text-white/90 leading-relaxed">
              Scan monitor yang aman hanya melalui aplikasi web resmi kami. Script ini berfungsi sebagai PREVIEW / DASHBOARD sementara yang dapat digunakan untuk keperluan pengembangan lokal.
            </p>
            <div className="mt-5 flex items-center justify-between rounded-full bg-white/20 p-3.5">
              <div className="text-left">
                <div className="flex items-center gap-3 mb-2">
                  <div className="rounded-full bg-white/20 px-3 py-1 text-center">
                    <span className="text-lg font-medium text-white">Detak</span>
                    <span className="text-xs text-white/80">BPM</span>
                  </div>
                  <div className="rounded-full bg-white/20 px-3 py-1 text-center">
                    <span className="text-2xl font-extrabold text-white">96</span>
                    <span className="text-[10px] text-white/80">HRV</span>
                  </div>
                </div>
                <div className="text-xs text-white/90/80 text-center">
                  <span className="text-[11px] font-semibold text-white/90">New Scan</span>
                  <span className="text-[11px] text-white/60">· will sync</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}