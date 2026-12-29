import { describe, expect, it } from 'vitest';
import {
  calculateBabyAge,
  getMonthIndexForDate,
  parseLocalDate,
  splitIsoDateTime,
  combineDateAndTime,
} from '../dates';

describe('calculateBabyAge', () => {
  it('computes exact age for Marius at 1 month (2026-11-29 -> 2026-12-29)', () => {
    const age = calculateBabyAge('2026-11-29T08:42:00', new Date(2026, 11, 29, 12, 0));
    expect(age.valid).toBe(true);
    expect(age.totalDays).toBe(30);
    expect(age.totalWeeks).toBe(4);
    expect(age.remainingDaysInWeek).toBe(2);
    expect(age.months).toBe(1);
    expect(age.days).toBe(0);
    expect(age.formattedAge).toBe('1 mois');
    expect(age.formattedWeeks).toBe('4 semaines et 2 jours');
    expect(age.isMonthiversaryToday).toBe(true);
    expect(age.nextMonthNumber).toBe(2);
    expect(age.daysUntilNextMonthiversary).toBe(31);
  });

  it('computes months and remaining days accurately', () => {
    const age = calculateBabyAge('2026-11-29T08:42:00', new Date(2027, 0, 2, 10, 0));
    expect(age.months).toBe(1);
    expect(age.days).toBe(4);
    expect(age.formattedAge).toBe('1 mois et 4 jours');
    expect(age.isMonthiversaryToday).toBe(false);
    expect(age.nextMonthNumber).toBe(2);
  });

  it('clamps end-of-month dates safely (Jan 31 -> Feb 28)', () => {
    const age = calculateBabyAge('2026-01-31', new Date(2026, 1, 28, 12, 0));
    expect(age.valid).toBe(true);
    expect(age.months).toBe(1);
    expect(age.days).toBe(0);
    expect(age.formattedAge).toBe('1 mois');
  });

  it('handles empty or invalid dates gracefully without NaN', () => {
    const empty = calculateBabyAge('');
    expect(empty.valid).toBe(false);
    expect(Number.isNaN(empty.totalDays)).toBe(false);
    expect(empty.formattedAge).toBe('Date de naissance à renseigner');

    const bad = calculateBabyAge('2026-99-99');
    expect(bad.valid).toBe(false);
  });
});

describe('date helpers', () => {
  it('parses local date without timezone shift', () => {
    const d = parseLocalDate('2026-11-29T08:42:00');
    expect(d?.getFullYear()).toBe(2026);
    expect(d?.getMonth()).toBe(10);
    expect(d?.getDate()).toBe(29);
    expect(d?.getHours()).toBe(8);
    expect(d?.getMinutes()).toBe(42);
  });

  it('computes month index relative to birth date', () => {
    expect(getMonthIndexForDate('2026-11-29', '2026-12-18')).toBe(0);
    expect(getMonthIndexForDate('2026-11-29', '2026-12-29')).toBe(1);
    expect(getMonthIndexForDate('2026-11-29', '2027-02-01')).toBe(2);
  });

  it('splits and combines ISO date/time', () => {
    expect(splitIsoDateTime('2026-11-29T08:42:00')).toEqual({
      date: '2026-11-29',
      time: '08:42',
    });
    expect(combineDateAndTime('2026-11-29', '08:42')).toBe('2026-11-29T08:42:00');
  });
});
