import { getLocalDateString, getLocalYesterdayString } from './date.ts';

export interface StreakResult {
  current_streak: number;
  longest_streak: number;
}

function stepDayBack(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const prev = new Date(y, m - 1, d);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateString(prev);
}

/**
 * Fungsi murni penghitung streak check-in sesuai rancangan.md §4.6.
 * `today` bertipe YYYY-MM-DD lokal agar deterministik saat diuji lintas batas hari/bulan.
 */
export function calculateStreakFromLogs(
  logDates: string[],
  today: string = getLocalDateString(),
): StreakResult {
  if (!logDates || logDates.length === 0) {
    return { current_streak: 0, longest_streak: 0 };
  }

  const dateSet = new Set(logDates);
  const sorted = Array.from(dateSet).sort();

  let longest = 0;
  let run = 0;
  let prevStr: string | null = null;

  for (const dateStr of sorted) {
    if (prevStr && stepDayBack(dateStr) === prevStr) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) {
      longest = run;
    }
    prevStr = dateStr;
  }

  const yesterday = getLocalYesterdayString(today);
  let start: string | null = null;
  if (dateSet.has(today)) {
    start = today;
  } else if (dateSet.has(yesterday)) {
    start = yesterday;
  }

  let current = 0;
  let cursor = start;
  while (cursor && dateSet.has(cursor)) {
    current += 1;
    cursor = stepDayBack(cursor);
  }

  return {
    current_streak: current,
    longest_streak: Math.max(longest, current),
  };
}
