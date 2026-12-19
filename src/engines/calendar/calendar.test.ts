import { describe, it, expect } from 'vitest';
import { CalendarRegistry } from './registry';
import type { GregorianDate } from './types';

describe('Calendar Engine Verification', () => {
  // Target Reference Date: August 24, 2026
  const refDate1: GregorianDate = { year: 2026, month: 8, day: 24 };
  
  // Target Reference Date: August 21, 2026
  const refDate2: GregorianDate = { year: 2026, month: 8, day: 21 };

  it('should correctly convert Gregorian August 24, 2026 to other systems', () => {
    const conversions = CalendarRegistry.convert(refDate1);
    
    // Hebrew: 11 Elul 5786
    expect(conversions['hebrew'].year).toBe(5786);
    expect(conversions['hebrew'].monthName).toBe('Elul');
    expect(conversions['hebrew'].day).toBe(11);
    
    // Hijri: Rabi' I 11, 1448
    expect(conversions['islamic-civil'].year).toBe(1448);
    expect(conversions['islamic-civil'].month).toBe(3); // Rabi' al-Awwal (3rd month)
    expect(conversions['islamic-civil'].day).toBe(11);

    // Saka: Bhadra 2, 1948 Saka
    expect(conversions['indian-saka'].year).toBe(1948);
    expect(conversions['indian-saka'].monthName).toBe('Bhadra');
    expect(conversions['indian-saka'].day).toBe(2);

    // Persian: Shahrivar 2, 1405 AP
    expect(conversions['persian'].year).toBe(1405);
    expect(conversions['persian'].monthName).toBe('Shahrivar');
    expect(conversions['persian'].day).toBe(2);

    // Vikram Samvat: Shravan Sud 12, 2082 VS
    expect(conversions['hindu-vikram'].year).toBe(2082);
    expect(conversions['hindu-vikram'].monthName).toBe('Shravan');
    expect(conversions['hindu-vikram'].day).toBe(12); // Sud 12 = Day 12 of lunar cycle
  });

  it('should correctly convert Gregorian August 21, 2026 to other systems', () => {
    const conversions = CalendarRegistry.convert(refDate2);
    
    // Hebrew: 8 Elul 5786
    expect(conversions['hebrew'].year).toBe(5786);
    expect(conversions['hebrew'].monthName).toBe('Elul');
    expect(conversions['hebrew'].day).toBe(8);

    // Hijri: Rabi' I 8, 1448
    expect(conversions['islamic-civil'].year).toBe(1448);
    expect(conversions['islamic-civil'].month).toBe(3);
    expect(conversions['islamic-civil'].day).toBe(8);

    // Saka: Sravana 30, 1948 Saka
    expect(conversions['indian-saka'].year).toBe(1948);
    expect(conversions['indian-saka'].monthName).toBe('Sravana');
    expect(conversions['indian-saka'].day).toBe(30);

    // Persian: Mordad 30, 1405 AP
    expect(conversions['persian'].year).toBe(1405);
    expect(conversions['persian'].monthName).toBe('Mordad');
    expect(conversions['persian'].day).toBe(30);

    // Vikram Samvat: Shravan Sud 9, 2082 VS
    expect(conversions['hindu-vikram'].year).toBe(2082);
    expect(conversions['hindu-vikram'].monthName).toBe('Shravan');
    expect(conversions['hindu-vikram'].day).toBe(9);
  });

  it('should perform round-trip conversion successfully', () => {
    const adapters = CalendarRegistry.getActiveAdapters();
    for (const adapter of adapters) {
      if (adapter.id === 'gregorian') continue;
      
      const converted = adapter.fromGregorian(refDate1);
      const roundTrip = adapter.toGregorian(converted);
      
      expect(roundTrip.year).toBe(refDate1.year);
      expect(roundTrip.month).toBe(refDate1.month);
      expect(roundTrip.day).toBe(refDate1.day);
    }
  });

  it('should handle leap-year boundaries correctly (e.g. Feb 29, 2024)', () => {
    const leapDate: GregorianDate = { year: 2024, month: 2, day: 29 };
    const conversions = CalendarRegistry.convert(leapDate);
    
    expect(conversions['gregorian'].month).toBe(2);
    expect(conversions['gregorian'].day).toBe(29);
    
    // Saka leap year (Chaitra starts Mar 21 instead of Mar 22)
    const sakaDate = conversions['indian-saka'];
    const formatted = CalendarRegistry.format(sakaDate);
    expect(formatted).toBeDefined();
  });

  describe('Future Years & Advanced Panchang Cases', () => {
    it('should correctly calculate Gujarati New Year 2030 (Kartak Sud 1)', () => {
      const gDate: GregorianDate = { year: 2030, month: 10, day: 27 };
      const conversions = CalendarRegistry.convert(gDate);
      const vikram = conversions['hindu-vikram'];
      
      expect(vikram.year).toBe(2087);
      expect(vikram.month).toBe(1); // Kartak
      expect(vikram.monthName).toBe('Kartak');
      expect(vikram.day).toBe(1); // Sud 1
    });

    it('should correctly calculate Diwali 2028 (Aaso Vad 30)', () => {
      const gDate: GregorianDate = { year: 2028, month: 10, day: 18 };
      const conversions = CalendarRegistry.convert(gDate);
      const vikram = conversions['hindu-vikram'];
      
      expect(vikram.year).toBe(2084);
      expect(vikram.month).toBe(12); // Aaso
      expect(vikram.monthName).toBe('Aaso');
      expect(vikram.day).toBe(30); // Vad 15 (mapped to 30 internally)
    });

    it('should handle skipped tithis (Kshaya Tithi) at sunrise in 2028', () => {
      // Shukla Pratipada was skipped between Oct 18 (Vad 30) and Oct 19 (Sud 2) in 2028
      const gDate1: GregorianDate = { year: 2028, month: 10, day: 18 };
      const gDate2: GregorianDate = { year: 2028, month: 10, day: 19 };
      
      const conv1 = CalendarRegistry.convert(gDate1)['hindu-vikram'];
      const conv2 = CalendarRegistry.convert(gDate2)['hindu-vikram'];
      
      expect(conv1.day).toBe(30); // Amavasya (Vad 30)
      expect(conv2.day).toBe(2); // Shukla Dwitiya (Sud 2)
    });

    it('should handle repeated tithis (Adhika Tithi) at sunrise in 2028', () => {
      // Shukla Dwadashi repeated on Oct 29 and Oct 30, 2028
      const gDate1: GregorianDate = { year: 2028, month: 10, day: 29 };
      const gDate2: GregorianDate = { year: 2028, month: 10, day: 30 };
      
      const conv1 = CalendarRegistry.convert(gDate1)['hindu-vikram'];
      const conv2 = CalendarRegistry.convert(gDate2)['hindu-vikram'];
      
      expect(conv1.day).toBe(12); // Shukla Dwadashi
      expect(conv2.day).toBe(12); // Shukla Dwadashi repeated
    });

    it('should correctly convert Chinese Lunisolar dates in 2026', () => {
      // Chinese New Year 2026: Feb 17, 2026 (Month 1, Day 1)
      const cnyDate: GregorianDate = { year: 2026, month: 2, day: 17 };
      const cny = CalendarRegistry.convert(cnyDate)['chinese'];
      expect(cny.year).toBe(2026);
      expect(cny.month).toBe(1);
      expect(cny.day).toBe(1);
      expect(cny.isLeapMonth).toBe(false);
      expect(cny.era).toBe('丙午 (Year of the Horse)');

      // Mid-Autumn Festival 2026: Sept 25, 2026 (Month 8, Day 15)
      const midAutumnDate: GregorianDate = { year: 2026, month: 9, day: 25 };
      const midAutumn = CalendarRegistry.convert(midAutumnDate)['chinese'];
      expect(midAutumn.month).toBe(8);
      expect(midAutumn.day).toBe(15);
      expect(midAutumn.isLeapMonth).toBe(false);
    });

    it('should match authoritative HKO 2027 Chinese New Year and Month 1 boundaries', () => {
      const adapter = CalendarRegistry.getAdapter('chinese')!;
      // Expected values independently verified from Hong Kong Observatory T2027e.txt
      const cases: Array<{
        g: GregorianDate;
        year: number;
        month: number;
        day: number;
        era: string;
        dayOfWeek: number;
      }> = [
        { g: { year: 2027, month: 2, day: 5 }, year: 2026, month: 12, day: 29, era: '丙午 (Year of the Horse)', dayOfWeek: 5 },
        { g: { year: 2027, month: 2, day: 6 }, year: 2027, month: 1, day: 1, era: '丁未 (Year of the Goat)', dayOfWeek: 6 },
        { g: { year: 2027, month: 2, day: 7 }, year: 2027, month: 1, day: 2, era: '丁未 (Year of the Goat)', dayOfWeek: 0 },
        { g: { year: 2027, month: 2, day: 19 }, year: 2027, month: 1, day: 14, era: '丁未 (Year of the Goat)', dayOfWeek: 5 },
        { g: { year: 2027, month: 2, day: 20 }, year: 2027, month: 1, day: 15, era: '丁未 (Year of the Goat)', dayOfWeek: 6 },
        { g: { year: 2027, month: 2, day: 21 }, year: 2027, month: 1, day: 16, era: '丁未 (Year of the Goat)', dayOfWeek: 0 },
        { g: { year: 2027, month: 3, day: 7 }, year: 2027, month: 1, day: 30, era: '丁未 (Year of the Goat)', dayOfWeek: 0 },
        { g: { year: 2027, month: 3, day: 8 }, year: 2027, month: 2, day: 1, era: '丁未 (Year of the Goat)', dayOfWeek: 1 },
      ];

      for (const c of cases) {
        const res = adapter.fromGregorian(c.g);
        expect(res.year, `${c.g.year}-${c.g.month}-${c.g.day} year`).toBe(c.year);
        expect(res.month, `${c.g.year}-${c.g.month}-${c.g.day} month`).toBe(c.month);
        expect(res.day, `${c.g.year}-${c.g.month}-${c.g.day} day`).toBe(c.day);
        expect(res.isLeapMonth).toBe(false);
        expect(res.era).toBe(c.era);
        expect(res.dayOfWeek).toBe(c.dayOfWeek);
      }
    });

    it('should accurately track zodiac transitions across 2025-2029', () => {
      const adapter = CalendarRegistry.getAdapter('chinese')!;
      const transitions: Array<{ g: GregorianDate; era: string }> = [
        { g: { year: 2025, month: 1, day: 28 }, era: '甲辰 (Year of the Dragon)' },
        { g: { year: 2025, month: 1, day: 29 }, era: '乙巳 (Year of the Snake)' },
        { g: { year: 2026, month: 2, day: 16 }, era: '乙巳 (Year of the Snake)' },
        { g: { year: 2026, month: 2, day: 17 }, era: '丙午 (Year of the Horse)' },
        { g: { year: 2027, month: 2, day: 5 }, era: '丙午 (Year of the Horse)' },
        { g: { year: 2027, month: 2, day: 6 }, era: '丁未 (Year of the Goat)' },
        { g: { year: 2028, month: 1, day: 25 }, era: '丁未 (Year of the Goat)' },
        { g: { year: 2028, month: 1, day: 26 }, era: '戊申 (Year of the Monkey)' },
        { g: { year: 2029, month: 2, day: 12 }, era: '戊申 (Year of the Monkey)' },
        { g: { year: 2029, month: 2, day: 13 }, era: '己酉 (Year of the Rooster)' },
      ];

      for (const t of transitions) {
        const res = adapter.fromGregorian(t.g);
        expect(res.era, `${t.g.year}-${t.g.month}-${t.g.day}`).toBe(t.era);
      }
    });

    it('should distinguish leap months in 2025 (Leap 6) and 2028 (Leap 5)', () => {
      const adapter = CalendarRegistry.getAdapter('chinese')!;

      // 2025 Leap Month 6: July 25 - August 22, 2025 (29 days)
      expect(adapter.fromGregorian({ year: 2025, month: 7, day: 24 })).toMatchObject({ year: 2025, month: 6, day: 30, isLeapMonth: false });
      const leap6Start = adapter.fromGregorian({ year: 2025, month: 7, day: 25 });
      expect(leap6Start).toMatchObject({ year: 2025, month: 6, day: 1, isLeapMonth: true });
      expect(leap6Start.monthName).toContain('Leap Month 6');
      expect(adapter.fromGregorian({ year: 2025, month: 8, day: 22 })).toMatchObject({ year: 2025, month: 6, day: 29, isLeapMonth: true });
      expect(adapter.fromGregorian({ year: 2025, month: 8, day: 23 })).toMatchObject({ year: 2025, month: 7, day: 1, isLeapMonth: false });

      // 2028 Leap Month 5: June 23 - July 21, 2028 (29 days)
      expect(adapter.fromGregorian({ year: 2028, month: 6, day: 22 })).toMatchObject({ year: 2028, month: 5, day: 30, isLeapMonth: false });
      const leap5Start = adapter.fromGregorian({ year: 2028, month: 6, day: 23 });
      expect(leap5Start).toMatchObject({ year: 2028, month: 5, day: 1, isLeapMonth: true });
      expect(leap5Start.monthName).toContain('Leap Month 5');
      expect(adapter.fromGregorian({ year: 2028, month: 6, day: 27 })).toMatchObject({ year: 2028, month: 5, day: 5, isLeapMonth: true });
      expect(adapter.fromGregorian({ year: 2028, month: 7, day: 21 })).toMatchObject({ year: 2028, month: 5, day: 29, isLeapMonth: true });
      expect(adapter.fromGregorian({ year: 2028, month: 7, day: 22 })).toMatchObject({ year: 2028, month: 6, day: 1, isLeapMonth: false });
    });

    it('should support unambiguous reverse conversion, cross-year dates, and reject invalid inputs', () => {
      const adapter = CalendarRegistry.getAdapter('chinese')!;

      // Regular vs leap month reverse conversion
      expect(adapter.toGregorian({ calendar: 'chinese', year: 2025, month: 6, day: 1, isLeapMonth: false })).toEqual({ year: 2025, month: 6, day: 25 });
      expect(adapter.toGregorian({ calendar: 'chinese', year: 2025, month: 6, day: 1, isLeapMonth: true })).toEqual({ year: 2025, month: 7, day: 25 });
      expect(adapter.toGregorian({ calendar: 'chinese', year: 2028, month: 5, day: 5, isLeapMonth: false })).toEqual({ year: 2028, month: 5, day: 28 });
      expect(adapter.toGregorian({ calendar: 'chinese', year: 2028, month: 5, day: 5, isLeapMonth: true })).toEqual({ year: 2028, month: 6, day: 27 });

      // Cross-Gregorian-year lunar dates (before 2025 window and across 2026->2027)
      expect(adapter.toGregorian({ calendar: 'chinese', year: 2024, month: 12, day: 2, isLeapMonth: false })).toEqual({ year: 2025, month: 1, day: 1 });
      expect(adapter.toGregorian({ calendar: 'chinese', year: 2026, month: 12, day: 29, isLeapMonth: false })).toEqual({ year: 2027, month: 2, day: 5 });

      // Invalid lunar dates rejected
      expect(() => adapter.toGregorian({ calendar: 'chinese', year: 2026, month: 12, day: 30, isLeapMonth: false })).toThrow(RangeError);
      expect(() => adapter.toGregorian({ calendar: 'chinese', year: 2027, month: 5, day: 1, isLeapMonth: true })).toThrow(RangeError);
      expect(() => adapter.toGregorian({ calendar: 'chinese', year: 2027, month: 13, day: 1, isLeapMonth: false })).toThrow(RangeError);
      expect(() => adapter.toGregorian({ calendar: 'chinese', year: 2025, month: 6, day: 30, isLeapMonth: true })).toThrow(RangeError);

      // Invalid Gregorian dates rejected
      expect(() => adapter.fromGregorian({ year: 2026, month: 2, day: 29 })).toThrow(RangeError);
      expect(() => adapter.fromGregorian({ year: 2026, month: 4, day: 31 })).toThrow(RangeError);
      expect(() => adapter.fromGregorian({ year: 2027, month: 2, day: 6.5 })).toThrow(RangeError);
    });

    it('should round-trip all 1,461 Gregorian dates across 2025-2028 and handle historical dates', () => {
      const adapter = CalendarRegistry.getAdapter('chinese')!;
      let count = 0;
      for (const y of [2025, 2026, 2027, 2028]) {
        for (let m = 1; m <= 12; m++) {
          const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
          for (let d = 1; d <= daysInMonth; d++) {
            const g: GregorianDate = { year: y, month: m, day: d };
            const lunar = adapter.fromGregorian(g);
            const rt = adapter.toGregorian(lunar);
            expect(rt).toEqual(g);
            count++;
          }
        }
      }
      expect(count).toBe(1461);

      // Historical & future dates outside 2025-2028 (e.g. 404.astro historical lookup)
      expect(adapter.fromGregorian({ year: 1950, month: 2, day: 17 })).toMatchObject({ year: 1950, month: 1, day: 1, isLeapMonth: false });
      expect(adapter.fromGregorian({ year: 2000, month: 2, day: 5 })).toMatchObject({ year: 2000, month: 1, day: 1, isLeapMonth: false });
      expect(adapter.fromGregorian({ year: 2029, month: 2, day: 13 })).toMatchObject({ year: 2029, month: 1, day: 1, isLeapMonth: false });
      expect(adapter.fromGregorian({ year: 2050, month: 1, day: 23 })).toMatchObject({ year: 2050, month: 1, day: 1, isLeapMonth: false });

      // today(timezone) respects valid IANA timezone and rejects invalid timezone
      expect(adapter.today('Asia/Hong_Kong').calendar).toBe('chinese');
      expect(() => adapter.today('Invalid/Timezone')).toThrow(RangeError);
    });

    it('should correctly convert Coptic calendar dates in 2026', () => {
      // Coptic Christmas: Jan 7, 2026 (29 Kiahk 1742 A.M.)
      const xmasDate: GregorianDate = { year: 2026, month: 1, day: 7 };
      const xmas = CalendarRegistry.convert(xmasDate)['coptic'];
      expect(xmas.year).toBe(1742);
      expect(xmas.monthName).toBe('Kiahk');
      expect(xmas.day).toBe(29);

      // Coptic New Year (Nayrouz): Sept 11, 2026 (1 Tout 1743 A.M.)
      const newYearDate: GregorianDate = { year: 2026, month: 9, day: 11 };
      const ny = CalendarRegistry.convert(newYearDate)['coptic'];
      expect(ny.year).toBe(1743);
      expect(ny.monthName).toBe('Tout');
      expect(ny.day).toBe(1);
    });

    it('should correctly convert Ethiopian calendar dates in 2026', () => {
      // Ethiopian Christmas (Genna): Jan 7, 2026 (29 Tahsas 2018 E.C.)
      const gennaDate: GregorianDate = { year: 2026, month: 1, day: 7 };
      const genna = CalendarRegistry.convert(gennaDate)['ethiopic'];
      expect(genna.year).toBe(2018);
      expect(genna.monthName).toBe('Tahsas');
      expect(genna.day).toBe(29);

      // Ethiopian New Year (Enkutatash): Sept 11, 2026 (1 Meskerem 2019 E.C.)
      const enkutatashDate: GregorianDate = { year: 2026, month: 9, day: 11 };
      const enkutatash = CalendarRegistry.convert(enkutatashDate)['ethiopic'];
      expect(enkutatash.year).toBe(2019);
      expect(enkutatash.monthName).toBe('Meskerem');
      expect(enkutatash.day).toBe(1);
    });
  });
});
