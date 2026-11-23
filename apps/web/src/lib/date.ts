// =====================================================
// HELPER TANGGAL LOKAL (Anti-UTC Offset Bug)
// Memastikan check-in 00.00 - 06.59 WIB tidak tercatat kemarin
// =====================================================

/**
 * Menghasilkan string tanggal YYYY-MM-DD berbasis zona waktu lokal pengguna
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Memformat string YYYY-MM-DD menjadi format tanggal Indonesia ramah pengguna
 * Contoh: "2026-11-24" -> "24 November 2026"
 */
export function formatIndonesianDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
}

/**
 * Menghitung streak aktif dan rekor streak terpanjang dari array log_date (YYYY-MM-DD)
 */
export function calculateStreakFromLogs(logDates: string[]): { current_streak: number; longest_streak: number } {
  if (!logDates || logDates.length === 0) {
    return { current_streak: 0, longest_streak: 0 };
  }

  // Hapus duplikat dan urutkan tanggal ascending (dari yang terlama ke terbaru)
  const sorted = Array.from(new Set(logDates)).sort();
  const todayStr = getLocalDateString(new Date());

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  let longest = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const dateStr of sorted) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const currentDate = new Date(y, m - 1, d);

    if (prevDate) {
      const diffDays = Math.round((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak += 1;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    } else {
      tempStreak = 1;
    }

    if (tempStreak > longest) {
      longest = tempStreak;
    }
    prevDate = currentDate;
  }

  // Hitung streak saat ini (harus aktif hari ini atau kemarin)
  const hasToday = sorted.includes(todayStr);
  const hasYesterday = sorted.includes(yesterdayStr);

  let current = 0;
  if (hasToday || hasYesterday) {
    let checkDate = new Date();
    if (!hasToday) {
      checkDate = yesterday;
    }

    while (true) {
      const checkStr = getLocalDateString(checkDate);
      if (sorted.includes(checkStr)) {
        current += 1;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  return {
    current_streak: current,
    longest_streak: Math.max(longest, current),
  };
}
