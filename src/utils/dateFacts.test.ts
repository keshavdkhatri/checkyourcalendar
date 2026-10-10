import { describe, it, expect } from 'vitest';
import {
  isLeapYear,
  getTotalDaysInYear,
  getDayOfYear,
  getDaysRemaining,
  getIsoWeekNumber,
  isValidDate,
  getDateQuickFacts,
} from './dateFacts';

describe('dateFacts Utility', () => {
  it('correctly identifies leap years and total days', () => {
    expect(isLeapYear(2025)).toBe(false);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2027)).toBe(false);
    expect(isLeapYear(2028)).toBe(true);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);

    expect(getTotalDaysInYear(2025)).toBe(365);
    expect(getTotalDaysInYear(2026)).toBe(365);
    expect(getTotalDaysInYear(2027)).toBe(365);
    expect(getTotalDaysInYear(2028)).toBe(366);
  });

  it('calculates day of year and days remaining accurately', () => {
    // Jan 1
    expect(getDayOfYear(2026, 1, 1)).toBe(1);
    expect(getDaysRemaining(2026, 1, 1)).toBe(364);

    // Oct 2, 2026 (Gandhi Jayanti)
    expect(getDayOfYear(2026, 10, 2)).toBe(275);
    expect(getDaysRemaining(2026, 10, 2)).toBe(90);

    // Dec 31
    expect(getDayOfYear(2026, 12, 31)).toBe(365);
    expect(getDaysRemaining(2026, 12, 31)).toBe(0);

    // Leap year Feb 29, 2028
    expect(getDayOfYear(2028, 2, 29)).toBe(60);
    expect(getDaysRemaining(2028, 2, 29)).toBe(306);
    expect(getDayOfYear(2028, 12, 31)).toBe(366);
    expect(getDaysRemaining(2028, 12, 31)).toBe(0);
  });

  it('calculates ISO week numbers correctly', () => {
    expect(getIsoWeekNumber(2026, 1, 1)).toBe(1);
    expect(getIsoWeekNumber(2026, 10, 2)).toBe(40);
    expect(getIsoWeekNumber(2026, 10, 4)).toBe(40);
    expect(getIsoWeekNumber(2026, 12, 31)).toBe(53);
    expect(getIsoWeekNumber(2028, 2, 29)).toBe(9);
  });

  it('validates calendar dates properly, including leap day', () => {
    expect(isValidDate(2026, 10, 2)).toBe(true);
    expect(isValidDate(2026, 2, 28)).toBe(true);
    expect(isValidDate(2026, 2, 29)).toBe(false);
    expect(isValidDate(2028, 2, 29)).toBe(true);
    expect(isValidDate(2026, 4, 31)).toBe(false);
    expect(isValidDate(2026, 13, 1)).toBe(false);
    expect(isValidDate(2026, 0, 1)).toBe(false);
  });

  it('provides complete date facts formatted per locale', () => {
    const enFacts = getDateQuickFacts({ year: 2026, month: 10, day: 2 }, 'en');
    expect(enFacts.weekdayLong).toBe('Friday');
    expect(enFacts.dayOfYear).toBe(275);
    expect(enFacts.dayOfYearStr).toBe('275');
    expect(enFacts.daysRemaining).toBe(90);
    expect(enFacts.isoWeek).toBe(40);
    expect(enFacts.isLeapYear).toBe(false);

    const hiFacts = getDateQuickFacts({ year: 2026, month: 10, day: 2 }, 'hi');
    expect(hiFacts.weekdayLong).toContain('शुक्रवार');
    expect(hiFacts.dayOfYearStr).toBe('२७५');
    expect(hiFacts.daysRemainingStr).toBe('९०');
    expect(hiFacts.isoWeekStr).toBe('४०');

    const guFacts = getDateQuickFacts({ year: 2026, month: 10, day: 2 }, 'gu');
    expect(guFacts.weekdayLong).toContain('શુક્રવાર');
    expect(guFacts.dayOfYearStr).toBe('૨૭૫');
    expect(guFacts.daysRemainingStr).toBe('૯૦');
    expect(guFacts.isoWeekStr).toBe('૪૦');
  });
});
