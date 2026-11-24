'use client';

import React, { useState, Suspense } from 'react';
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
  CalendarCheck,
} from 'lucide-react';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/assessment';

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
      await new Promise((resolve) => setTimeout(resolve, 500));
      localStorage.setItem('detoxnet_auth_token', 'token_' + Date.now());
      localStorage.setItem('detoxnet_user_name', email.split('@')[0]);
      localStorage.removeItem('detoxnet_guest_session');
      setSuccessMsg('Berhasil masuk. Mengarahkan ke halaman selanjutnya...');
      setTimeout(() => {
        router.push(redirectTarget);
      }, 400);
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
      await new Promise((resolve) => setTimeout(resolve, 600));
      localStorage.setItem('detoxnet_auth_token', 'token_' + Date.now());
      localStorage.setItem('detoxnet_user_name', fullName);
      localStorage.removeItem('detoxnet_guest_session');
      setSuccessMsg('Pendaftaran berhasil. Mengarahkan ke halaman selanjutnya...');
      setTimeout(() => {
        router.push(redirectTarget);
      }, 400);
    } catch {
      setErrorMsg('Terjadi kendala saat mendaftarkan akun. Silakan coba kembali.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    localStorage.removeItem('detoxnet_auth_token');
    localStorage.setItem('detoxnet_guest_session', 'active');
    router.push(redirectTarget);
  };

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Kolom Kiri: Nilai & Filosofi Ketenangan */}
      <div className="lg:col-span-6 space-y-6 lg:pr-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border hairline-border bg-[var(--surface)] text-[var(--ink-muted)] text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-[#6A9E96]" />
          <span>Ruang Ketenangan Digital</span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight leading-tight">
          Menata kebiasaan layar, <br />
          <span className="font-editorial italic font-normal text-[#1D4A38] dark:text-[#2DD4BF]">
            tanpa rasa cemas.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
          Dengan akun DetoxNet, seluruh perkembangan refleksi harianmu tersimpan rapi, sehingga kamu dapat memantau perbaikan mutu tidur dan fokus belajarmu dari waktu ke waktu.
        </p>

        {/* 2 Keuntungan Akun */}
        <div className="space-y-4 pt-2">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1D4A38]/10 dark:bg-[#2DD4BF]/20 text-[#1D4A38] dark:text-[#2DD4BF] flex items-center justify-center shrink-0 mt-0.5">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Simpan Progres Rencana 7 Hari</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                Centang misi harianmu dan catat suasana hati tanpa rasa takut kehilangan rentetan streak.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1D4A38]/10 dark:bg-[#2DD4BF]/20 text-[#1D4A38] dark:text-[#2DD4BF] flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Kendali Penuh &amp; Privasi</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                Data milikmu seutuhnya. Kamu bebas mengekspor atau menghapus seluruh catatan kapan saja di menu Pengaturan.
              </p>
            </div>
          </div>
        </div>

        {/* Kutipan Reflektif */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border hairline-border italic text-xs text-[var(--ink-muted)] leading-relaxed">
          &ldquo;Bukan disuruh menjauhi ponsel selamanya, tapi diajari tahu kapan harus meletakkannya agar tidur kembali lelap.&rdquo;
        </div>
      </div>

      {/* Kolom Kanan: Kartu Form Masuk / Daftar */}
      <div className="lg:col-span-6">
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          {/* Tab Switcher */}
          <div className="p-1 rounded-xl border hairline-border bg-[var(--bg)] flex items-center">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                tab === 'login'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              Masuk ke Akun
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                tab === 'register'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              Daftar Akun Baru
            </button>
          </div>

          {/* Pesan Feedback */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#1D4A38]"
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
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#1D4A38]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#1D4A38] hover:bg-[#15382B] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] disabled:opacity-50 text-white dark:text-[#111722] font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] mt-2 cursor-pointer"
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#1D4A38]"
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#1D4A38]"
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
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#1D4A38]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border hairline-border bg-[var(--bg)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[#1D4A38]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#1D4A38] hover:bg-[#15382B] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] disabled:opacity-50 text-white dark:text-[#111722] font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] mt-2 cursor-pointer"
              >
                <span>{isLoading ? 'Mendaftarkan...' : 'Daftar Akun Baru'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Opsi Lanjut Sebagai Tamu */}
          <div className="pt-4 border-t hairline-border text-center space-y-3">
            <span className="text-xs text-[var(--ink-muted)] block">
              Hanya ingin mencoba evaluasi terlebih dahulu?
            </span>
            <button
              type="button"
              onClick={handleContinueAsGuest}
              className="w-full py-2.5 rounded-xl border hairline-border hover:border-[#1D4A38]/40 hover:bg-[var(--mist)] text-xs font-semibold text-[var(--ink)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#2D7A5C] dark:text-[#52B788]" />
              <span>Lanjut sebagai Tamu (Tanpa Akun)</span>
            </button>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Data hasil evaluasi akan disimpan lokal di browser perangkat ini.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between selection:bg-[#1D4A38] selection:text-white transition-colors">
      {/* Top Header */}
      <header className="max-w-7xl mx-auto w-full px-4 sm:px-8 h-20 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-[#1D4A38] text-white flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-[var(--ink)]">
            DetoxNet
          </span>
        </a>

        <a
          href="/"
          className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </a>
      </header>

      {/* Main Body Dual-Column */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-16">
        <Suspense fallback={<div className="text-xs text-[var(--ink-muted)]">Memuat halaman masuk...</div>}>
          <AuthContent />
        </Suspense>
      </main>

      {/* Footer Minimalis */}
      <footer className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-6 text-center text-xs text-[var(--ink-muted)] border-t hairline-border">
        <span>DetoxNet menjunjung tinggi privasi dan martabat pengguna. Data Anda adalah milik Anda.</span>
      </footer>
    </div>
  );
}
