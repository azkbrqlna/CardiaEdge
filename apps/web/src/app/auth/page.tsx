'use client';

import React, { useEffect, useId, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Compass,
  Lock,
  Mail,
  User,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowLeft,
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
  'Sesi Anda tidak aktif. Silakan masuk, atau lanjutkan sebagai Tamu untuk menyimpan data di perangkat ini saja.';

function BrandHeader() {
  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 h-20 flex items-center justify-between">
      <a href="/" className="flex items-center gap-3 group">
        <div className="w-8 h-8 rounded-full border border-[var(--primary)]/30 flex items-center justify-center text-[var(--primary)] group-hover:scale-105 transition-all">
          <Compass className="w-4 h-4" aria-hidden="true" />
        </div>
        <span className="font-display font-extrabold text-xl tracking-tight text-[var(--ink)]">
          DETOXNET
        </span>
      </a>

      <a
        href="/"
        className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Kembali ke Beranda</span>
      </a>
    </div>
  );
}

function Feedback({ tone, children }: { tone: 'error' | 'success'; children: React.ReactNode }) {
  const isError = tone === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border ${
        isError
          ? 'bg-[var(--accent)]/10 border-[var(--accent)]/40 text-[var(--ink)]'
          : 'bg-[var(--primary)]/10 border-[var(--primary)]/40 text-[var(--ink)]'
      }`}
    >
      <Icon
        className={`w-4 h-4 shrink-0 mt-0.5 ${isError ? 'text-[var(--accent)]' : 'text-[var(--primary)]'}`}
        aria-hidden="true"
      />
      <span>{children}</span>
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
      <label htmlFor={id} className="text-xs font-semibold text-[var(--ink)] block">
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
          className={`w-full pl-10 ${trailing ? 'pr-11' : 'pr-4'} py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:opacity-60`}
        />
        {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-[11px] text-[var(--ink-muted)]">
          {hint}
        </p>
      )}
    </div>
  );
}

function SubmitButton({ isLoading, label, loadingLabel }: { isLoading: boolean; label: string; loadingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      aria-busy={isLoading}
      className="w-full min-h-11 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/90 disabled:opacity-60 text-[var(--on-accent)] font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
    >
      <span>{isLoading ? loadingLabel : label}</span>
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
      ) : (
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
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

  const [tab, setTab] = useState<Tab>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Pesan sesuai alasan pengalihan dari halaman terproteksi.
  useEffect(() => {
    const reason = searchParams.get('reason');
    if (reason === 'required' || reason === 'expired') setErrorMsg(SESSION_EXPIRED_MESSAGE);
  }, [searchParams]);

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
      setErrorMsg(toMessage(error, 'Gagal masuk. Silakan coba lagi.'));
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
      setErrorMsg('Kata sandi minimal 8 karakter.');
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
      setErrorMsg(toMessage(error, 'Pendaftaran gagal. Silakan coba lagi.'));
      setIsLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    rememberGuestMode();
    router.replace(nextPath);
    router.refresh();
  };

  const passwordToggle = (id: string) => (
    <button
      type="button"
      onClick={() => setShowPassword((visible) => !visible)}
      className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1"
      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
      aria-pressed={showPassword}
      aria-controls={id}
    >
      {showPassword ? (
        <EyeOff className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Eye className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );

  if (status === 'loading') {
    return (
      <div className="max-w-md w-full text-center py-16 text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
        Memeriksa sesi…
      </div>
    );
  }

  if (status === 'authenticated' && user) {
    return <SignedInCard user={user} nextPath={nextPath} />;
  }

  return (
    <div className="max-w-md w-full bg-[var(--surface)] border hairline-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-display font-bold text-2xl uppercase tracking-tight text-[var(--ink)]">
          {tab === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
        </h1>
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
          {tab === 'login'
            ? 'Masuk untuk menyimpan riwayat evaluasi dan memantau kemajuan detoks di perangkat mana pun.'
            : 'Mulai perjalanan digital yang lebih tenang dan terukur.'}
        </p>
      </div>

      <div role="tablist" aria-label="Pilih masuk atau daftar" className="p-1 rounded-full border hairline-border bg-[var(--bg)] flex items-center">
        {(['login', 'register'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => switchTab(value)}
            className={`flex-1 min-h-9 py-2 text-xs font-semibold rounded-full transition-all ${
              tab === value
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {value === 'login' ? 'Masuk' : 'Daftar Baru'}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="space-y-3 empty:hidden">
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
            placeholder="••••••••"
            autoComplete="current-password"
            disabled={isLoading}
            icon={<Lock className="w-4 h-4" aria-hidden="true" />}
            trailing={passwordToggle(fieldIds.loginPassword)}
          />
          <SubmitButton isLoading={isLoading} label="Masuk ke Akun" loadingLabel="Memeriksa…" />
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4" noValidate>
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
            hint="Gunakan minimal 8 karakter yang mudah Anda ingat."
            trailing={passwordToggle(fieldIds.registerPassword)}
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
          <SubmitButton isLoading={isLoading} label="Daftar Akun Baru" loadingLabel="Mendaftarkan…" />
        </form>
      )}

      <div className="relative flex items-center justify-center py-1">
        <div className="border-t hairline-border w-full" />
        <span className="bg-[var(--surface)] px-3 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] absolute">
          atau
        </span>
      </div>

      <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <span className="font-semibold text-xs text-[var(--ink)] block">Mode Tamu (Privat)</span>
            <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
              Evaluasi tanpa akun. Data tersimpan hanya di browser ini dan tidak dikirim ke server. Data tamu tidak
              otomatis berpindah bila Anda membuat akun.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleContinueAsGuest}
          className="w-full min-h-11 py-2.5 rounded-xl border border-[var(--primary)]/40 bg-[var(--surface)] text-xs font-semibold uppercase tracking-wider text-[var(--ink)] hover:border-[var(--primary)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <span>Lanjut sebagai Tamu</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function SignedInCard({ user, nextPath }: { user: SessionUser; nextPath: string }) {
  return (
    <div className="max-w-md w-full bg-[var(--surface)] border hairline-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-5 text-center">
      <div className="w-12 h-12 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h1 className="font-display font-bold text-xl tracking-tight text-[var(--ink)]">
          Anda sudah masuk
        </h1>
        <p className="text-xs text-[var(--ink-muted)] break-words">
          {user.full_name} · {user.email}
        </p>
      </div>
      <a
        href={nextPath}
        className="inline-flex items-center justify-center gap-2 w-full min-h-11 px-6 py-3 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] font-display font-bold text-xs uppercase tracking-wider transition-all active:scale-[0.98]"
      >
        <span>Lanjutkan</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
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
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between selection:bg-[var(--primary)] selection:text-[var(--on-primary)] transition-colors">
      <BrandHeader />

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <React.Suspense
          fallback={
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
              Memuat autentikasi…
            </div>
          }
        >
          <AuthContent />
        </React.Suspense>
      </main>

      <footer className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-6 text-center text-xs text-[var(--ink-muted)] border-t hairline-border">
        <span>
          © 2026 DetoxNet: Pendamping Refleksi Kesejahteraan Digital. DetoxNet bukan alat diagnosis medis.
        </span>
      </footer>
    </div>
  );
}
