import { LunarDay, LunarMonth, SolarDay } from 'tyme4ts';
import type { CalendarAdapter, GregorianDate, CalendarDate, MonthInfo } from '../types';

interface ChineseMonthMeta {
  number: number;
  pinyin: string;
  hanzi: string;
  name: string;
}

export const CHINESE_ZODIAC_BRANCH_ORDER = [
  'Rat',
  'Ox',
  'Tiger',
  'Rabbit',
  'Dragon',
  'Snake',
  'Horse',
  'Goat',
  'Monkey',
  'Rooster',
  'Dog',
  'Pig'
] as const;

export type ChineseZodiacAnimal = typeof CHINESE_ZODIAC_BRANCH_ORDER[number];

const MONTH_META: ChineseMonthMeta[] = [
  { number: 1, pinyin: 'Zhengyue', hanzi: '正月', name: 'Month 1 (Zhengyue / 正月)' },
  { number: 2, pinyin: 'Eryue', hanzi: '二月', name: 'Month 2 (Eryue / 二月)' },
  { number: 3, pinyin: 'Sanyue', hanzi: '三月', name: 'Month 3 (Sanyue / 三月)' },
  { number: 4, pinyin: 'Siyue', hanzi: '四月', name: 'Month 4 (Siyue / 四月)' },
  { number: 5, pinyin: 'Wuyue', hanzi: '五月', name: 'Month 5 (Wuyue / 五月)' },
  { number: 6, pinyin: 'Liuyue', hanzi: '六月', name: 'Month 6 (Liuyue / 六月)' },
  { number: 7, pinyin: 'Qiyue', hanzi: '七月', name: 'Month 7 (Qiyue / 七月)' },
  { number: 8, pinyin: 'Bayue', hanzi: '八月', name: 'Month 8 (Bayue / 八月)' },
  { number: 9, pinyin: 'Jiuyue', hanzi: '九月', name: 'Month 9 (Jiuyue / 九月)' },
  { number: 10, pinyin: 'Shiyue', hanzi: '十月', name: 'Month 10 (Shiyue / 十月)' },
  { number: 11, pinyin: 'Dongyue', hanzi: '十一月', name: 'Month 11 (Dongyue / 十一月)' },
  { number: 12, pinyin: 'Layue', hanzi: '腊月', name: 'Month 12 (Layue / 腊月)' }
];

function assertInteger(value: unknown, label: string): asserts value is number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new RangeError(`Invalid ${label}: expected an integer, received ${String(value)}`);
  }
}

function getMonthName(month: number, isLeapMonth: boolean): string {
  const meta = MONTH_META[month - 1];
  if (!meta) {
    return isLeapMonth ? `Leap Month ${month}` : `Month ${month}`;
  }
  return isLeapMonth
    ? `Leap Month ${month} (Run ${meta.pinyin} / 闰${meta.hanzi})`
    : meta.name;
}

export class ChineseAdapter implements CalendarAdapter {
  readonly id = 'chinese';
  readonly name = 'Chinese Traditional (Lunisolar)';
  readonly type = 'lunisolar';

  private static MONTHS: MonthInfo[] = MONTH_META.map(({ number, name }) => ({ number, name }));

  fromGregorian(date: GregorianDate): CalendarDate {
    assertInteger(date?.year, 'Gregorian year');
    assertInteger(date?.month, 'Gregorian month');
    assertInteger(date?.day, 'Gregorian day');

    if (date.month < 1 || date.month > 12) {
      throw new RangeError(`Invalid Gregorian month: ${date.month}`);
    }
    if (date.day < 1 || date.day > 31) {
      throw new RangeError(`Invalid Gregorian day: ${date.day}`);
    }

    // Validate exact Gregorian date and compute timezone-independent weekday in UTC
    const utcDate = new Date(Date.UTC(date.year, date.month - 1, date.day));
    utcDate.setUTCFullYear(date.year);
    if (
      utcDate.getUTCFullYear() !== date.year ||
      utcDate.getUTCMonth() + 1 !== date.month ||
      utcDate.getUTCDate() !== date.day
    ) {
      throw new RangeError(`Invalid Gregorian date: ${date.year}-${date.month}-${date.day}`);
    }

    let lunarDay: LunarDay;
    try {
      lunarDay = SolarDay.fromYmd(date.year, date.month, date.day).getLunarDay();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new RangeError(`Unsupported Gregorian date for Chinese calendar (${date.year}-${date.month}-${date.day}): ${msg}`);
    }

    const lunarMonth = lunarDay.getLunarMonth();
    const sixtyCycle = lunarMonth.getLunarYear().getSixtyCycle();
    const yearName = sixtyCycle.getName();
    const branchIndex = sixtyCycle.getEarthBranch().getIndex();
    const zodiac = CHINESE_ZODIAC_BRANCH_ORDER[branchIndex];

    const year = lunarDay.getYear();
    const month = Math.abs(lunarDay.getMonth());
    const day = lunarDay.getDay();
    const isLeapMonth = lunarMonth.isLeap();
    const monthName = getMonthName(month, isLeapMonth);
    const dayOfWeek = utcDate.getUTCDay();

    return {
      calendar: this.id,
      year,
      month,
      day,
      monthName,
      era: zodiac ? `${yearName} (Year of the ${zodiac})` : yearName,
      dayOfWeek,
      isLeapMonth
    };
  }

  toGregorian(date: CalendarDate): GregorianDate {
    assertInteger(date?.year, 'Chinese lunar year');
    assertInteger(date?.month, 'Chinese lunar month');
    assertInteger(date?.day, 'Chinese lunar day');

    if (date.isLeapMonth !== undefined && typeof date.isLeapMonth !== 'boolean') {
      throw new RangeError(`Invalid isLeapMonth flag: expected boolean, received ${String(date.isLeapMonth)}`);
    }
    if (date.month < 1 || date.month > 12) {
      throw new RangeError(`Invalid Chinese lunar month: ${date.month}`);
    }
    if (date.day < 1 || date.day > 30) {
      throw new RangeError(`Invalid Chinese lunar day: ${date.day}`);
    }

    const signedMonth = date.isLeapMonth ? -date.month : date.month;

    let solar: SolarDay;
    try {
      // Validate month existence (including leap month) before constructing the day
      const lunarMonth = LunarMonth.fromYm(date.year, signedMonth);
      if (date.day > lunarMonth.getDayCount()) {
        throw new RangeError(
          `Day ${date.day} exceeds length (${lunarMonth.getDayCount()}) of Chinese lunar month ${date.year}-${date.isLeapMonth ? 'L' : ''}${date.month}`
        );
      }
      solar = LunarDay.fromYmd(date.year, signedMonth, date.day).getSolarDay();
    } catch (err) {
      if (err instanceof RangeError) throw err;
      const msg = err instanceof Error ? err.message : String(err);
      throw new RangeError(
        `Invalid Chinese lunar date (${date.year}-${date.isLeapMonth ? 'L' : ''}${date.month}-${date.day}): ${msg}`
      );
    }

    return {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay()
    };
  }

  format(date: CalendarDate): string {
    const monthLabel = date.monthName || getMonthName(date.month, Boolean(date.isLeapMonth));
    const eraStr = date.era ? `${date.era} · ` : '';
    return `${eraStr}${monthLabel}, Day ${date.day}`;
  }

  today(timezone?: string): CalendarDate {
    const now = new Date();
    if (timezone) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(now);

      const year = parseInt(parts.find(p => p.type === 'year')?.value || '', 10);
      const month = parseInt(parts.find(p => p.type === 'month')?.value || '', 10);
      const day = parseInt(parts.find(p => p.type === 'day')?.value || '', 10);

      return this.fromGregorian({ year, month, day });
    }

    return this.fromGregorian({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate()
    });
  }

  getMonths(): MonthInfo[] {
    return ChineseAdapter.MONTHS;
  }
}
