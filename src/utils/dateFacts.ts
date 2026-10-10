import type { Locale } from '../i18n/types';
import { toIndicDigits } from '../i18n/calendarTranslations';

/**
 * Determines whether a Gregorian year is a leap year.
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * Returns the total number of days in a Gregorian year (365 or 366).
 */
export function getTotalDaysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

const DAYS_BEFORE_MONTH_COMMON = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const DAYS_BEFORE_MONTH_LEAP = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];

/**
 * Calculates the day of the year (1–366) for a given Gregorian date.
 */
export function getDayOfYear(year: number, month: number, day: number): number {
  const table = isLeapYear(year) ? DAYS_BEFORE_MONTH_LEAP : DAYS_BEFORE_MONTH_COMMON;
  return table[month - 1] + day;
}

/**
 * Calculates the days remaining in the Gregorian year after this date.
 */
export function getDaysRemaining(year: number, month: number, day: number): number {
  return getTotalDaysInYear(year) - getDayOfYear(year, month, day);
}

/**
 * Calculates the ISO 8601 week number (1–53) for a given date.
 * ISO weeks start on Monday, and week 1 is the week with the year's first Thursday.
 */
export function getIsoWeekNumber(year: number, month: number, day: number): number {
  const date = new Date(Date.UTC(year, month - 1, day));
  // ISO day of week: Monday is 1, ..., Sunday is 7
  const dayNum = date.getUTCDay() || 7;
  // Set date to nearest Thursday: current date + 4 - current day number
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  // Get first day of that ISO year
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  // Calculate full weeks to nearest Thursday
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

/**
 * Validates whether a year/month/day combination forms a real calendar date.
 */
export function isValidDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12) return false;
  if (day < 1) return false;
  const daysInMonth = [
    31,
    isLeapYear(year) ? 29 : 28,
    31, 30, 31, 30, 31, 31, 30, 31, 30, 31
  ][month - 1];
  return day <= daysInMonth;
}

export interface DateQuickFactsResult {
  weekdayLong: string;
  dayOfYear: number;
  dayOfYearStr: string;
  totalDays: number;
  totalDaysStr: string;
  daysRemaining: number;
  daysRemainingStr: string;
  isoWeek: number;
  isoWeekStr: string;
  isLeapYear: boolean;
  percentOfYear: number;
  percentOfYearStr: string;
}

/**
 * Computes all date quick facts deterministically with optional locale digit formatting.
 */
export function getDateQuickFacts(
  date: { year: number; month: number; day: number },
  locale: Locale = 'en'
): DateQuickFactsResult {
  const { year, month, day } = date;
  const jsDate = new Date(year, month - 1, day);
  const localeTag = locale === 'hi' ? 'hi-IN' : locale === 'gu' ? 'gu-IN' : 'en-US';
  const weekdayLong = new Intl.DateTimeFormat(localeTag, { weekday: 'long' }).format(jsDate);

  const leap = isLeapYear(year);
  const totalDays = getTotalDaysInYear(year);
  const dayOfYear = getDayOfYear(year, month, day);
  const daysRemaining = totalDays - dayOfYear;
  const isoWeek = getIsoWeekNumber(year, month, day);
  const percentOfYear = Math.round((dayOfYear / totalDays) * 1000) / 10;

  return {
    weekdayLong,
    dayOfYear,
    dayOfYearStr: toIndicDigits(dayOfYear, locale),
    totalDays,
    totalDaysStr: toIndicDigits(totalDays, locale),
    daysRemaining,
    daysRemainingStr: toIndicDigits(daysRemaining, locale),
    isoWeek,
    isoWeekStr: toIndicDigits(isoWeek, locale),
    isLeapYear: leap,
    percentOfYear,
    percentOfYearStr: toIndicDigits(percentOfYear, locale),
  };
}
