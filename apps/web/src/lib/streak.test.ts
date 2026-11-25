import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStreakFromLogs } from './streak.ts';

test('log kosong menghasilkan streak 0', () => {
  assert.deepEqual(calculateStreakFromLogs([], '2026-11-25'), {
    current_streak: 0,
    longest_streak: 0,
  });
});

test('hanya ada log hari ini menghasilkan streak 1', () => {
  assert.deepEqual(calculateStreakFromLogs(['2026-11-25'], '2026-11-25'), {
    current_streak: 1,
    longest_streak: 1,
  });
});

test('hanya ada log kemarin tetap mempertahankan streak aktif 1', () => {
  assert.deepEqual(calculateStreakFromLogs(['2026-11-24'], '2026-11-25'), {
    current_streak: 1,
    longest_streak: 1,
  });
});

test('bolong 1 hari memutuskan current_streak tetapi menjaga longest_streak', () => {
  assert.deepEqual(
    calculateStreakFromLogs(['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-25'], '2026-11-25'),
    {
      current_streak: 1,
      longest_streak: 3,
    },
  );
});

test('streak beruntun lintas pergantian bulan terhitung akurat', () => {
  assert.deepEqual(
    calculateStreakFromLogs(
      ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-11-30'],
      '2026-12-02',
    ),
    {
      current_streak: 4,
      longest_streak: 4,
    },
  );
});
