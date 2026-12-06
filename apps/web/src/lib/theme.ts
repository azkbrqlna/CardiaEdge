'use client';

import { STORAGE_KEYS } from './constants';

/** Membaca preferensi tema gelap dari DOM atau localStorage tanpa melempar error. */
export function readDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return (
      document.documentElement.classList.contains('dark') ||
      window.matchMedia?.('(prefers-color-scheme: dark)').matches === true
    );
  } catch {
    return document.documentElement.classList.contains('dark');
  }
}

/** Menerapkan kelas `.dark` pada `<html>` sekaligus menyimpannya ke localStorage. */
export function applyDarkTheme(dark: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', dark);
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, dark ? 'dark' : 'light');
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
}

/** Menyelaraskan kelas `.dark` di DOM dengan preferensi tersimpan lalu mengembalikannya. */
export function syncDarkTheme(): boolean {
  const dark = readDarkTheme();
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark);
  }
  return dark;
}
