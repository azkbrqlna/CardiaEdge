'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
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
} from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg('Harap lengkapi alamat email dan kata sandi Anda.');
      return;
    }

    setIsLoading(true);
    try {
      // Simulasi / integrasi login API
      await new Promise((resolve) => setTimeout(resolve, 600));
      // Simpan status session auth mock
      localStorage.setItem('detoxnet_auth_token', 'mock_token_' + Date.now());
      localStorage.setItem('detoxnet_user_name', email.split('@')[0]);
      setSuccessMsg('Berhasil masuk. Mengarahkan ke dashboard...');
      setTimeout(() => {
        router.push('/dashboard');
      }, 500);
    } catch {
      setErrorMsg('Gagal masuk. Periksa kembali email atau kata sandi Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!fullName || !email || !password || !confirmPassword) {
      setErrorMsg('Harap isi semua kolom formulir pendaftaran.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal harus terdiri dari 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok dengan kata sandi.');
      return;
    }

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      localStorage.setItem('detoxnet_auth_token', 'mock_token_' + Date.now());
      localStorage.setItem('detoxnet_user_name', fullName);
      setSuccessMsg('Pendaftaran berhasil. Mengarahkan ke dashboard...');
      setTimeout(() => {
        router.push('/dashboard');
      }, 500);
    } catch {
      setErrorMsg('Terjadi kendala saat mendaftarkan akun. Silakan coba kembali.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    // Pastikan token login dihapus agar status murni Mode Tamu
    localStorage.removeItem('detoxnet_auth_token');
    localStorage.setItem('detoxnet_guest_session', 'active');
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between selection:bg-teal-500 selection:text-white transition-colors">
      {/* Top Bar Minimalis */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 h-20 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-full border border-teal-600/30 flex items-center justify-center text-teal-700 dark:text-teal-400 group-hover:scale-105 transition-all">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-[var(--ink)]">
            DETOXNET
          </span>
        </a>

        <a
          href="/"
          className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </a>
      </div>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="max-w-md w-full bg-[var(--surface)] border hairline-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* Header Kartu */}
          <div className="text-center space-y-2">
            <h1 className="font-display font-bold text-2xl uppercase tracking-tight text-[var(--ink)]">
              {tab === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
            </h1>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              {tab === 'login'
                ? 'Kelola riwayat evaluasi kebiasaan dan progres detoks Anda.'
                : 'Mulai perjalanan digital yang lebih tenang dan sadar.'}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="p-1 rounded-full border hairline-border bg-[var(--bg)] flex items-center">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all ${
                tab === 'login'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all ${
                tab === 'register'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              Daftar Baru
            </button>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-400 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-400 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Formulir */}
          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--ink)] block">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--ink)] block">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-full bg-teal-700 hover:bg-teal-600 disabled:opacity-50 text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] mt-2"
              >
                <span>{isLoading ? 'Memproses...' : 'Masuk ke Akun'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--ink)] block">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--ink)] block">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--ink)] block">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--ink)] block">
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-full bg-teal-700 hover:bg-teal-600 disabled:opacity-50 text-white font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] mt-2"
              >
                <span>{isLoading ? 'Mendaftarkan...' : 'Daftar Akun Baru'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Pembatas Horizontal */}
          <div className="relative flex items-center justify-center py-1">
            <div className="border-t hairline-border w-full" />
            <span className="bg-[var(--surface)] px-3 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] absolute">
              atau
            </span>
          </div>

          {/* Opsi Mode Tamu (Sesuai rancangan.md) */}
          <div className="p-4 rounded-2xl border hairline-border bg-[var(--bg)] space-y-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold text-xs text-[var(--ink)] block">
                  Mode Tamu (Privat &amp; Anonim)
                </span>
                <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                  Data tersimpan lokal di browser ini tanpa dikirim atau dicatat ke server. Data lokal tidak otomatis disinkronkan bila Anda mendaftar akun nantinya.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinueAsGuest}
              className="w-full py-2.5 rounded-full border hairline-border hover:border-teal-700/50 bg-[var(--surface)] text-xs font-semibold uppercase tracking-wider text-[var(--ink)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>Lanjut sebagai Tamu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer Minimalis */}
      <footer className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-6 text-center text-xs text-[var(--ink-muted)] border-t hairline-border">
        <span>© 2026 DetoxNet: Pendamping Refleksi Kesejahteraan Digital. Menghormati privasi dan martabat pengguna.</span>
      </footer>
    </div>
  );
}
