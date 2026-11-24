'use client';

import React, { useId, useState } from 'react';
import Link from 'next/link';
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
import { TornPaperDivider } from '@/components/ui/TornPaperDivider';

type Tab = 'login' | 'register';

const SESSION_EXPIRED_MESSAGE =
  'Untuk melanjutkan evaluasi dan menyimpan kemajuan detoksmu, silakan masuk ke akun atau lanjutkan langsung sebagai Tamu tanpa akun.';

const VERT_TORN_FILL =
  'M 50 0 L 24 0 L 28.2 19 L 29.1 37 L 24.0 57 L 23.8 71 L 25.7 86 L 19.1 98 L 20.3 113 L 25.6 126 L 18.8 139 L 19.3 152 L 21.9 172 L 22.7 186 L 18.9 202 L 18.1 218 L 19.1 236 L 22.5 251 L 23.2 261 L 19.8 283 L 27.9 304 L 23.7 323 L 21.7 341 L 24.4 362 L 18.8 373 L 29.4 391 L 26.1 402 L 27.7 421 L 26.2 433 L 26.9 446 L 29.7 463 L 29.5 474 L 27.5 489 L 18.7 506 L 19.1 521 L 23.6 535 L 29.8 553 L 20.9 568 L 18.1 580 L 23.5 599 L 22.0 621 L 25.9 638 L 17.8 656 L 22.1 670 L 18.8 686 L 14.8 704 L 22.1 716 L 28.3 733 L 26.2 753 L 25.5 773 L 24.6 790 L 21.6 810 L 20.4 826 L 23.5 848 L 28.5 869 L 21.2 879 L 27.3 889 L 34.1 908 L 26.0 925 L 23.8 937 L 18.7 957 L 21.3 971 L 27.6 990 L 18.9 1011 L 24.3 1027 L 25.7 1040 L 26.8 1053 L 26.8 1065 L 22.9 1085 L 29.8 1095 L 27.5 1116 L 19.3 1129 L 22.0 1139 L 24.9 1151 L 19.3 1163 L 25.3 1180 L 25.2 1199 L 27.0 1215 L 21.5 1226 L 21.6 1237 L 27.9 1258 L 19.8 1274 L 27.1 1295 L 26.4 1310 L 28.8 1326 L 22.9 1339 L 23.3 1356 L 27.1 1370 L 27.0 1383 L 21.2 1401 L 19.5 1417 L 26.7 1437 L 22.4 1440 L 50 1440 Z';

const VERT_TORN_EDGE =
  'M 24 0 L 28.2 19 L 29.1 37 L 24.0 57 L 23.8 71 L 25.7 86 L 19.1 98 L 20.3 113 L 25.6 126 L 18.8 139 L 19.3 152 L 21.9 172 L 22.7 186 L 18.9 202 L 18.1 218 L 19.1 236 L 22.5 251 L 23.2 261 L 19.8 283 L 27.9 304 L 23.7 323 L 21.7 341 L 24.4 362 L 18.8 373 L 29.4 391 L 26.1 402 L 27.7 421 L 26.2 433 L 26.9 446 L 29.7 463 L 29.5 474 L 27.5 489 L 18.7 506 L 19.1 521 L 23.6 535 L 29.8 553 L 20.9 568 L 18.1 580 L 23.5 599 L 22.0 621 L 25.9 638 L 17.8 656 L 22.1 670 L 18.8 686 L 14.8 704 L 22.1 716 L 28.3 733 L 26.2 753 L 25.5 773 L 24.6 790 L 21.6 810 L 20.4 826 L 23.5 848 L 28.5 869 L 21.2 879 L 27.3 889 L 34.1 908 L 26.0 925 L 23.8 937 L 18.7 957 L 21.3 971 L 27.6 990 L 18.9 1011 L 24.3 1027 L 25.7 1040 L 26.8 1053 L 26.8 1065 L 22.9 1085 L 29.8 1095 L 27.5 1116 L 19.3 1129 L 22.0 1139 L 24.9 1151 L 19.3 1163 L 25.3 1180 L 25.2 1199 L 27.0 1215 L 21.5 1226 L 21.6 1237 L 27.9 1258 L 19.8 1274 L 27.1 1295 L 26.4 1310 L 28.8 1326 L 22.9 1339 L 23.3 1356 L 27.1 1370 L 27.0 1383 L 21.2 1401 L 19.5 1417 L 26.7 1437 L 22.4 1440';

function VerticalTornDivider() {
  return (
    <div
      className="hidden md:block absolute top-0 bottom-0 right-full -mr-[1px] w-12 sm:w-16 lg:w-20 z-20 pointer-events-none select-none h-full"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 50 1440"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <path
          d={VERT_TORN_EDGE}
          fill="none"
          stroke="rgba(0, 0, 0, 0.22)"
          strokeWidth="3.5"
          className="dark:stroke-black/60"
        />
        <path
          d={VERT_TORN_EDGE}
          fill="none"
          stroke="rgba(255, 255, 255, 0.55)"
          strokeWidth="1.5"
          className="dark:stroke-white/10"
        />
        <path
          d={VERT_TORN_FILL}
          className="fill-[var(--surface)] transition-colors duration-300"
        />
      </svg>
    </div>
  );
}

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
      <Icon
        className={`w-4 h-4 shrink-0 mt-0.5 ${isError ? 'text-[var(--accent)]' : 'text-[var(--primary)]'}`}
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
          className={`w-full pl-10 ${trailing ? 'pr-11' : 'pr-4'} py-2 sm:py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all disabled:opacity-60`}
        />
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
  const initialReasonMsg =
    reason === 'required' || reason === 'expired' ? SESSION_EXPIRED_MESSAGE : null;

  const [tab, setTab] = useState<Tab>('login');
  const [showPassword, setShowPassword] = useState(false);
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

  const passwordToggle = (id: string) => (
    <button
      type="button"
      onClick={() => setShowPassword((visible) => !visible)}
      className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded-lg transition-colors"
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
      <div className="w-full min-h-screen flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] gap-2 bg-[var(--surface)]">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
        <span>Menghubungkan sesi…</span>
      </div>
    );
  }

  if (status === 'authenticated' && user) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[var(--bg)]">
        <SignedInCard user={user} nextPath={nextPath} />
      </div>
    );
  }

  return (
    <div className="w-full h-screen max-h-screen h-dvh grid grid-cols-1 md:grid-cols-12 items-stretch overflow-hidden bg-[var(--surface)]">
      {/* Kolom Kiri: Visual Brand Panel Fullscreen (Sesuai Referensi Gambar) */}
      <div className="md:col-span-5 lg:col-span-5 bg-[#184635] dark:bg-[#0D241C] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between items-center text-center relative overflow-hidden h-full">
        {/* Tombol kembali mobile */}
        <div className="w-full flex items-center justify-between z-10 md:justify-center">
          <Link
            href="/"
            className="md:hidden text-xs text-emerald-200/90 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/20 backdrop-blur-sm border border-white/10"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
          <span className="text-xs uppercase tracking-widest font-mono text-emerald-300/90">
            Selamat Datang di
          </span>
          <div className="w-8 md:hidden" />
        </div>

        {/* Logo Emblem Tengah Sesuai Gambar Referensi */}
        <div className="my-auto py-4 flex flex-col items-center z-10 space-y-4">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white dark:bg-[#161920] shadow-2xl flex items-center justify-center border-4 border-emerald-400/30 text-[#184635] dark:text-[#2DD4BF] transition-transform duration-300 hover:scale-105">
            <Compass className="w-12 h-12 sm:w-14 sm:h-14 stroke-[1.75]" aria-hidden="true" />
          </div>
          <div>
            <span className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-white block">
              DetoxNet
            </span>
            <span className="text-xs text-emerald-200/90 font-editorial italic lowercase">
              ruang refleksi digital
            </span>
          </div>
        </div>

        {/* Deskripsi & Nilai Refleksi */}
        <div className="z-10 max-w-sm space-y-1">
          <p className="text-xs text-emerald-100/80 leading-relaxed font-normal">
            Pahami ritme penggunaan layarmu dan bangun waktu istirahat yang lebih teratur tanpa tekanan.
          </p>
          <span className="text-[10px] font-mono text-emerald-300/70 block pt-0.5">
            Techcomfest 2027 · SDG 3
          </span>
        </div>

        {/* Sobekan Kertas Khusus Layar Mobile (Horizontal) */}
        <div className="block md:hidden w-full absolute bottom-0 left-0 right-0 z-20">
          <TornPaperDivider
            variant="variant1"
            fillColor="var(--surface)"
            darkFillColor="var(--surface)"
            heightClass="h-6 sm:h-8"
          />
        </div>
      </div>

      {/* Kolom Kanan: Form Interaktif Fullscreen Fixed Tanpa Scroll */}
      <div className="md:col-span-7 lg:col-span-7 bg-[var(--surface)] p-6 sm:p-8 lg:p-10 relative flex flex-col justify-between h-full">
        {/* Pembatas Sobekan Kertas Vertikal (Desktop) Menggantikan Awan */}
        <VerticalTornDivider />

        {/* Top Navigation Bar: Tombol Kembali ke Beranda Desktop */}
        <div className="hidden md:flex items-center justify-end w-full relative z-10 shrink-0">
          <Link
            href="/"
            className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border hairline-border hover:bg-[var(--bg)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="space-y-4 max-w-md mx-auto w-full relative z-10 my-auto py-2">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-[var(--ink)]">
              {tab === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
            </h1>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed mt-0.5">
              {tab === 'login'
                ? 'Masuk untuk memantau kebiasaan layar dan misi detoks 7 harimu.'
                : 'Lengkapi formulir untuk memulai evaluasi dengan riwayat tersimpan.'}
            </p>
          </div>

          {/* Pesan Sesi atau Status Validasi */}
          <div aria-live="polite" className="space-y-2 empty:hidden">
            {errorMsg && <Feedback tone="error">{errorMsg}</Feedback>}
            {successMsg && <Feedback tone="success">{successMsg}</Feedback>}
          </div>

          {/* Form Masuk */}
          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-3.5" noValidate>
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

              {/* Tombol Masuk Penuh + Link Daftar di Bawahnya */}
              <div className="pt-2 text-center space-y-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="w-full py-3 px-6 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-strong)] disabled:opacity-60 text-[var(--on-primary)] font-display font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 shadow-md active:scale-[0.98]"
                >
                  <span>{isLoading ? 'Memeriksa…' : 'Masuk'}</span>
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>

                <p className="text-xs text-[var(--ink-muted)]">
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => switchTab('register')}
                    className="font-bold text-[var(--primary)] hover:underline focus:outline-none"
                  >
                    Daftar di sini
                  </button>
                </p>
              </div>
            </form>
          ) : (
            /* Form Daftar */
            <form onSubmit={handleRegister} className="space-y-3" noValidate>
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

              {/* Tombol Daftar Penuh + Link Masuk di Bawahnya */}
              <div className="pt-2 text-center space-y-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="w-full py-3 px-6 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-strong)] disabled:opacity-60 text-[var(--on-primary)] font-display font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 shadow-md active:scale-[0.98]"
                >
                  <span>{isLoading ? 'Mendaftarkan…' : 'Daftar Akun'}</span>
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>

                <p className="text-xs text-[var(--ink-muted)]">
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => switchTab('login')}
                    className="font-bold text-[var(--primary)] hover:underline focus:outline-none"
                  >
                    Masuk di sini
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* Opsi Mode Tamu (Tanpa Akun) */}
          <div className="pt-3 border-t hairline-border">
            <div className="p-3 rounded-2xl border hairline-border bg-[var(--bg)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-[var(--ink)] block">
                    Mode Tamu (Privat)
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)] block">
                    Coba asesmen tanpa akun. Data disimpan lokal di browser.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="shrink-0 px-3 py-1.5 rounded-lg border border-[var(--primary)]/30 hover:border-[var(--primary)] bg-[var(--surface)] text-[11px] font-bold text-[var(--primary)] hover:text-[var(--primary-strong)] transition-all flex items-center gap-1 active:scale-[0.98]"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Minimal Fullscreen Fixed */}
        <div className="w-full text-center sm:text-left text-[11px] text-[var(--ink-muted)] pt-2 shrink-0 relative z-10">
          <span>
            © 2026 DetoxNet — Alat refleksi mandiri, bukan pengganti diagnosis medis.
          </span>
        </div>
      </div>
    </div>
  );
}

function SignedInCard({ user, nextPath }: { user: SessionUser; nextPath: string }) {
  return (
    <div className="max-w-md w-full mx-auto bg-[var(--surface)] border hairline-border rounded-3xl p-8 shadow-2xl space-y-6 text-center">
      <div className="w-16 h-16 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center mx-auto border border-[var(--primary)]/30">
        <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h1 className="font-display font-extrabold text-2xl tracking-tight text-[var(--ink)] uppercase">
          Sesi Anda Sudah Aktif
        </h1>
        <p className="text-xs text-[var(--ink-muted)] break-words leading-relaxed">
          Masuk sebagai <strong className="text-[var(--ink)]">{user.full_name}</strong> ({user.email}).
        </p>
      </div>
      <a
        href={nextPath}
        className="inline-flex items-center justify-center gap-2 w-full min-h-12 px-6 py-3.5 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-display font-bold text-xs uppercase tracking-wider transition-all hover:bg-[var(--primary-strong)] active:scale-[0.98] shadow-sm"
      >
        <span>Lanjutkan ke Aplikasi</span>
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
    <div className="h-screen max-h-screen h-dvh w-full overflow-hidden bg-[var(--surface)] text-[var(--ink)] selection:bg-[var(--primary)] selection:text-[var(--on-primary)] transition-colors">
      <React.Suspense
        fallback={
          <div className="w-full h-screen flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] gap-2 bg-[var(--surface)]">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
            <span>Memuat autentikasi…</span>
          </div>
        }
      >
        <AuthContent />
      </React.Suspense>
    </div>
  );
}
