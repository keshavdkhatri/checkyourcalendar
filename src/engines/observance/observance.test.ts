import { describe, it, expect } from 'vitest';
import { ObservanceEngine } from './engine';
import { CalendarRegistry } from '../calendar/registry';
import { mockStories } from '../../data/mockData';
import { OBSERVANCE_CATEGORIES, getCategoryInfo, getObservancesForCategory } from './categories';
import type { GregorianDate } from '../calendar/types';

describe('Observance Engine Verification', () => {
  it('should match Smarta Shravan Putrada Ekadashi on August 23, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 8, day: 23 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    expect(matches.length).toBeGreaterThan(0);
    const ekadashi = matches.find(m => m.id === 'putrada-ekadashi');
    expect(ekadashi).toBeDefined();
    expect(ekadashi?.name).toBe('Smarta Shravan Putrada Ekadashi');
  });

  it('should match Vaishnava Shravan Putrada Ekadashi on August 24, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 8, day: 24 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    expect(matches.length).toBeGreaterThan(0);
    const ekadashi = matches.find(m => m.id === 'putrada-ekadashi');
    expect(ekadashi).toBeDefined();
    expect(ekadashi?.name).toBe('Vaishnava Shravan Putrada Ekadashi');
  });

  it('should NOT match Shravan Putrada Ekadashi on September 7, 2026 (Krishna Paksha Ekadashi)', () => {
    const date: GregorianDate = { year: 2026, month: 9, day: 7 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    const ekadashi = matches.find(m => m.id === 'putrada-ekadashi');
    expect(ekadashi).toBeUndefined();
  });

  it('should match Remembrance Day for Victims of Terrorism on August 21, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 8, day: 21 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    expect(matches.length).toBeGreaterThan(0);
    const terrorismDay = matches.find(m => m.id === 'remembrance-victims-terrorism');
    expect(terrorismDay).toBeDefined();
    expect(terrorismDay?.name).toBe('International Day of Remembrance for Victims of Terrorism');
  });

  it('should match Kajari Teej on August 31, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 8, day: 31 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const teej = matches.find(m => m.id === 'kajari-teej');
    expect(teej).toBeDefined();
    expect(teej?.name).toBe('Kajari Teej');
  });

  it('should match Bol Choth (Bahula Chaturthi) and Nag Panchami on September 1, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 9, day: 1 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const bolChoth = matches.find(m => m.id === 'bol-choth');
    expect(bolChoth).toBeDefined();
    expect(bolChoth?.name).toBe('Bol Choth (Bahula Chaturthi)');

    const nagPanchami = matches.find(m => m.id === 'nag-panchami');
    expect(nagPanchami).toBeDefined();
  });

  it('should match Randhan Chhath on September 2, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 9, day: 2 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const chhath = matches.find(m => m.id === 'randhan-chhath');
    expect(chhath).toBeDefined();
    expect(chhath?.name).toBe('Randhan Chhath');
  });

  it('should match Shitala Satam on September 3, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 9, day: 3 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const satam = matches.find(m => m.id === 'shitala-satam');
    expect(satam).toBeDefined();
    expect(satam?.name).toBe('Shitala Satam');
  });

  it('should match Krishna Janmashtami on September 4, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 9, day: 4 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const janmashtami = matches.find(m => m.id === 'janmashtami');
    expect(janmashtami).toBeDefined();
    expect(janmashtami?.name).toBe('Krishna Janmashtami');
    expect(janmashtami?.storyRef).toBe('janmashtami');
  });

  it('should match Nand Mahotsav on September 5, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 9, day: 5 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const nand = matches.find(m => m.id === 'nand-mahotsav');
    expect(nand).toBeDefined();
    expect(nand?.name).toBe('Nand Mahotsav');
  });

  it('should match Vaikuntha Ekadashi on December 20, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 12, day: 20 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const vaikuntha = matches.find(m => m.id === 'vaikuntha-ekadashi');
    expect(vaikuntha).toBeDefined();
    expect(vaikuntha?.name).toBe('Vaikuntha Ekadashi');
  });

  it('should match International Day of Peace on September 21, 2026', () => {
    const date: GregorianDate = { year: 2026, month: 9, day: 21 };
    const matches = ObservanceEngine.getObservancesForDate(date);
    
    const peaceDay = matches.find(m => m.id === 'international-day-peace');
    expect(peaceDay).toBeDefined();
    expect(peaceDay?.name).toBe('International Day of Peace');
  });

  describe('Story and Observance Relationship Integrity', () => {
    it('should ensure all storyRefs in observances resolve to existing mockStories', () => {
      const allObservances = ObservanceEngine.getAllObservances();
      for (const obs of allObservances) {
        if (obs.storyRef) {
          expect(mockStories[obs.storyRef]).toBeDefined();
          expect(mockStories[obs.storyRef].slug).toBe(obs.storyRef);
        }
      }
    });

    it('should ensure all relatedObservances in mockStories resolve to valid registered observances', () => {
      const allObservances = ObservanceEngine.getAllObservances();
      const observanceIdSet = new Set(allObservances.map(o => o.id));

      for (const story of Object.values(mockStories)) {
        for (const rel of story.relatedObservances) {
          expect(rel.url.startsWith('/observance/')).toBe(true);
          const slug = rel.url.replace('/observance/', '');
          expect(observanceIdSet.has(slug)).toBe(true);
        }
      }
    });

    it('should ensure story CTA validity rule is correctly evaluated', () => {
      // Valid storyRef:
      expect(Boolean('putrada-ekadashi' && mockStories['putrada-ekadashi'])).toBe(true);
      expect(Boolean('janmashtami' && mockStories['janmashtami'])).toBe(true);

      // Missing storyRef:
      const missingRef = undefined;
      expect(Boolean(missingRef && mockStories[missingRef])).toBe(false);

      // Invalid storyRef (e.g. non-existent story slug):
      const invalidRef = 'non-existent-story-key';
      expect(Boolean(invalidRef && mockStories[invalidRef])).toBe(false);
    });
    it('should correctly sort stories chronologically by associated event date', () => {
      const stories = Object.values(mockStories).sort((a, b) => {
        const dateA = a.eventDate || a.publishDate;
        const dateB = b.eventDate || b.publishDate;
        return new Date(dateA).getTime() - new Date(dateB).getTime();
      });

      expect(stories.length).toBe(3);
      expect(stories[0].slug).toBe('remembrance-victims-terrorism'); // Aug 21
      expect(stories[1].slug).toBe('putrada-ekadashi'); // Aug 24
      expect(stories[2].slug).toBe('janmashtami'); // Sep 4
    });

    it('should ensure all stories have valid tradition, storyType, and month metadata', () => {
      for (const story of Object.values(mockStories)) {
        expect(story.tradition).toBeDefined();
        expect(typeof story.tradition).toBe('string');
        expect(story.traditionLabel).toBeDefined();
        expect(story.storyType).toBeDefined();
        expect(story.storyTypeLabel).toBeDefined();
        expect(story.month).toBeGreaterThanOrEqual(1);
        expect(story.month).toBeLessThanOrEqual(12);
        expect(story.eventDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    });
  });

  describe('Calendar-Specific Monthly View Generation', () => {
    const supportedCalendars = [
      'hindu-vikram', 'islamic-civil', 'hebrew', 'persian',
      'indian-saka', 'chinese', 'coptic', 'ethiopic'
    ];

    it('should convert all days of September 2026 for each calendar system without error', () => {
      for (const calId of supportedCalendars) {
        const adapter = CalendarRegistry.getAdapter(calId);
        expect(adapter).toBeDefined();

        for (let day = 1; day <= 30; day++) {
          const gDate: GregorianDate = { year: 2026, month: 9, day };
          const converted = adapter!.fromGregorian(gDate);
          expect(converted).toBeDefined();
          expect(converted.calendar).toBe(calId);

          const formatted = adapter!.format(converted);
          expect(formatted).toBeDefined();
          expect(formatted.length).toBeGreaterThan(0);
        }
      }
    });

    it('should correctly format Vikram Samvat for September 4, 2026 (Janmashtami)', () => {
      const adapter = CalendarRegistry.getAdapter('hindu-vikram')!;
      const converted = adapter.fromGregorian({ year: 2026, month: 9, day: 4 });
      const formatted = adapter.format(converted);

      expect(formatted).toContain('Shravan');
      expect(formatted).toContain('Vad 8');
      expect(formatted).toContain('2082 VS');
    });

    it('should match Chinese, Coptic, and Ethiopian observances in 2026', () => {
      // Chinese New Year: Feb 17, 2026
      const cnyObs = ObservanceEngine.getObservancesForDate({ year: 2026, month: 2, day: 17 });
      expect(cnyObs.some(o => o.id === 'chinese-new-year')).toBe(true);

      // Mid-Autumn Festival: Sept 25, 2026
      const midAutumnObs = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 25 });
      expect(midAutumnObs.some(o => o.id === 'mid-autumn-festival')).toBe(true);

      // Coptic & Ethiopian New Year: Sept 11, 2026
      const nyObs = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 11 });
      expect(nyObs.some(o => o.id === 'coptic-new-year')).toBe(true);
      expect(nyObs.some(o => o.id === 'enkutatash')).toBe(true);
    });

    it('should correctly scope observances by calendar on monthly pages', () => {
      // A. Sept 1, 2026 on Hindu/Vikram Samvat shows Bol Choth & Nag Panchami
      const hinduSept1 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 1 }, 'hindu-vikram');
      expect(hinduSept1.some(o => o.id === 'bol-choth')).toBe(true);
      expect(hinduSept1.some(o => o.id === 'nag-panchami')).toBe(true);

      // B. Sept 1, 2026 on Chinese does NOT show Bol Choth or Nag Panchami
      const chineseSept1 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 1 }, 'chinese');
      expect(chineseSept1.some(o => o.id === 'bol-choth')).toBe(false);
      expect(chineseSept1.some(o => o.id === 'nag-panchami')).toBe(false);
      expect(chineseSept1.length).toBe(0);

      // C. Sept 2, 2026 on Chinese does NOT show Randhan Chhath
      const chineseSept2 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 2 }, 'chinese');
      expect(chineseSept2.some(o => o.id === 'randhan-chhath')).toBe(false);

      // D. Sept 3, 2026 on Chinese does NOT show Shitala Satam
      const chineseSept3 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 3 }, 'chinese');
      expect(chineseSept3.some(o => o.id === 'shitala-satam')).toBe(false);

      // E. Sept 4, 2026 on Chinese does NOT show Krishna Janmashtami
      const chineseSept4 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 4 }, 'chinese');
      expect(chineseSept4.some(o => o.id === 'janmashtami')).toBe(false);

      // F. Chinese observances appear on Chinese calendar
      const chineseSept25 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 25 }, 'chinese');
      expect(chineseSept25.some(o => o.id === 'mid-autumn-festival')).toBe(true);

      // But Mid-Autumn does NOT appear on Hindu/Vikram calendar
      const hinduSept25 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 25 }, 'hindu-vikram');
      expect(hinduSept25.some(o => o.id === 'mid-autumn-festival')).toBe(false);

      // G. Global multi-calendar /date page retains all observances
      const globalSept1 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 1 });
      expect(globalSept1.some(o => o.id === 'bol-choth')).toBe(true);
      expect(globalSept1.some(o => o.id === 'nag-panchami')).toBe(true);

      // H. Coptic, Ethiopian, Islamic, Hebrew calendar isolation
      const copticSept11 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 11 }, 'coptic');
      expect(copticSept11.some(o => o.id === 'coptic-new-year')).toBe(true);
      expect(copticSept11.some(o => o.id === 'enkutatash')).toBe(false);

      const ethiopicSept11 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 11 }, 'ethiopic');
      expect(ethiopicSept11.some(o => o.id === 'enkutatash')).toBe(true);
      expect(ethiopicSept11.some(o => o.id === 'coptic-new-year')).toBe(false);

      const chineseSept11 = ObservanceEngine.getObservancesForDate({ year: 2026, month: 9, day: 11 }, 'chinese');
      expect(chineseSept11.length).toBe(0);
    });
  });

  describe('Rolling Year Configuration', () => {
    it('should provide supported year offsets [-1, 0, 1, 2]', async () => {
      const { SUPPORTED_YEAR_OFFSETS, BUILD_YEAR, SUPPORTED_YEARS, getSupportedYears } = await import('../../config/years');
      expect(SUPPORTED_YEAR_OFFSETS).toEqual([-1, 0, 1, 2]);
      expect(SUPPORTED_YEARS.length).toBe(4);
      expect(SUPPORTED_YEARS).toEqual([
        BUILD_YEAR - 1,
        BUILD_YEAR,
        BUILD_YEAR + 1,
        BUILD_YEAR + 2
      ]);
      expect(getSupportedYears(2026)).toEqual([2025, 2026, 2027, 2028]);
    });
  });

  describe('Observance Multi-Year Resolution (getDatesForObservance)', () => {
    it('should resolve fixed Gregorian observances across requested years', () => {
      const years = [2025, 2026, 2027, 2028];
      const result = ObservanceEngine.getDatesForObservance('republic-day-india', years);

      expect(Object.keys(result)).toEqual(['2025', '2026', '2027', '2028']);
      expect(result[2025]).toEqual([{ year: 2025, month: 1, day: 26 }]);
      expect(result[2026]).toEqual([{ year: 2026, month: 1, day: 26 }]);
      expect(result[2027]).toEqual([{ year: 2027, month: 1, day: 26 }]);
      expect(result[2028]).toEqual([{ year: 2028, month: 1, day: 26 }]);
    });

    it('should resolve fixed non-Gregorian calendar observances across requested years', () => {
      const years = [2025, 2026, 2027, 2028];
      const result = ObservanceEngine.getDatesForObservance('coptic-new-year', years);

      expect(Object.keys(result)).toEqual(['2025', '2026', '2027', '2028']);
      for (const y of years) {
        expect(result[y].length).toBeGreaterThanOrEqual(1);
        expect(result[y][0].month).toBe(9); // 1 Tout falls in September (11 or 12)
        expect(result[y][0].year).toBe(y);
      }
    });

    it('should resolve calculated Janmashtami across requested years', () => {
      const years = [2025, 2026, 2027, 2028];
      const result = ObservanceEngine.getDatesForObservance('janmashtami', years);

      expect(Object.keys(result)).toEqual(['2025', '2026', '2027', '2028']);
      // 2026 Janmashtami is verified for Sept 4, 2026
      expect(result[2026]).toEqual([{ year: 2026, month: 9, day: 4 }]);
      for (const y of years) {
        expect(result[y].length).toBeGreaterThanOrEqual(1);
        expect(result[y][0].year).toBe(y);
      }
    }, 15000);

    it('should resolve Raksha Bandhan across requested years (2025-2028)', () => {
      const years = [2025, 2026, 2027, 2028];
      const result = ObservanceEngine.getDatesForObservance('raksha-bandhan', years);

      expect(Object.keys(result)).toEqual(['2025', '2026', '2027', '2028']);
      expect(result[2025]).toEqual([{ year: 2025, month: 8, day: 9 }]);
      expect(result[2026]).toEqual([{ year: 2026, month: 8, day: 28 }]);
      expect(result[2027]).toEqual([{ year: 2027, month: 8, day: 17 }]);
      expect(result[2028]).toEqual([{ year: 2028, month: 8, day: 5 }]);
    });

    it('should resolve calculated Kajari Teej and Nag Panchami for 2026', () => {
      const kajariResult = ObservanceEngine.getDatesForObservance('kajari-teej', [2026]);
      expect(kajariResult[2026].some(d => d.month === 8 && d.day === 31)).toBe(true);

      const nagResult = ObservanceEngine.getDatesForObservance('nag-panchami', [2026]);
      expect(nagResult[2026].some(d => d.month === 9 && d.day === 1)).toBe(true);
    });

    it('should resolve calculated Vaikuntha Ekadashi for 2026', () => {
      const vaikunthaResult = ObservanceEngine.getDatesForObservance('vaikuntha-ekadashi', [2026]);
      expect(vaikunthaResult[2026]).toEqual([{ year: 2026, month: 12, day: 20 }]);
    });

    it('should resolve calculated Shravan Putrada Ekadashi accurately across 2025-2028 with exact joint and split occurrences', () => {
      const years = [2025, 2026, 2027, 2028];
      const putradaResult = ObservanceEngine.getDatesForObservance('putrada-ekadashi', years);

      expect(putradaResult[2025]).toEqual([{ year: 2025, month: 8, day: 5 }]);
      expect(putradaResult[2026]).toEqual([
        { year: 2026, month: 8, day: 23 },
        { year: 2026, month: 8, day: 24 }
      ]);
      expect(putradaResult[2027]).toEqual([{ year: 2027, month: 8, day: 12 }]);
      expect(putradaResult[2028]).toEqual([{ year: 2028, month: 8, day: 1 }]);
    }, 15000);

    it('should resolve Islamic, Hebrew, and Persian observances across requested years', () => {
      const years = [2025, 2026, 2027, 2028];

      // Islamic: Eid al-Fitr (1 Shawwal)
      const eidResult = ObservanceEngine.getDatesForObservance('eid-al-fitr', years);
      for (const y of years) {
        expect(eidResult[y].length).toBeGreaterThanOrEqual(1);
        expect(eidResult[y][0].year).toBe(y);
      }

      // Hebrew: Rosh Hashanah (1 Tishrei)
      const roshResult = ObservanceEngine.getDatesForObservance('rosh-hashanah', years);
      for (const y of years) {
        expect(roshResult[y].length).toBeGreaterThanOrEqual(1);
        expect(roshResult[y][0].year).toBe(y);
      }

      // Persian: Nowruz (1 Farvardin - usually March 20 or 21)
      const nowruzResult = ObservanceEngine.getDatesForObservance('nowruz', years);
      for (const y of years) {
        expect(nowruzResult[y].length).toBe(1);
        expect(nowruzResult[y][0].month).toBe(3);
        expect(nowruzResult[y][0].year).toBe(y);
      }
    }, 15000);

    it('should return empty object for invalid observance slug', () => {
      const result = ObservanceEngine.getDatesForObservance('non-existent-slug', [2025, 2026]);
      expect(result).toEqual({});
    });

    it('should have populated aliases on all 80 observances', () => {
      const all = ObservanceEngine.getAllObservances();
      expect(all.length).toBe(80);
      for (const obs of all) {
        expect(obs.aliases).toBeDefined();
        expect(Array.isArray(obs.aliases)).toBe(true);
        expect(obs.aliases!.length).toBeGreaterThan(0);
      }
    });

    describe('Phase B Batch 1 Observance Verification', () => {
      const batch1Slugs = [
        'christmas',
        'christmas-eve',
        'gregorian-new-year',
        'new-years-eve',
        'good-friday',
        'easter-sunday',
        'world-teachers-day',
        'world-childrens-day',
        'friendship-day',
        'international-womens-day',
        'international-yoga-day'
      ];

      it('should ensure all 11 Batch 1 observances exist with unique slugs', () => {
        const all = ObservanceEngine.getAllObservances();
        const allSlugs = all.map(o => o.id);
        const uniqueSlugs = new Set(allSlugs);

        expect(all.length).toBe(80);
        expect(uniqueSlugs.size).toBe(80);

        for (const slug of batch1Slugs) {
          const found = ObservanceEngine.getObservanceById(slug);
          expect(found).toBeDefined();
          expect(found?.id).toBe(slug);
        }
      });

      it('should resolve fixed Gregorian observances correctly across 2025-2028', () => {
        const years = [2025, 2026, 2027, 2028];

        const fixedChecks: Array<{ slug: string; month: number; day: number }> = [
          { slug: 'christmas', month: 12, day: 25 },
          { slug: 'christmas-eve', month: 12, day: 24 },
          { slug: 'gregorian-new-year', month: 1, day: 1 },
          { slug: 'new-years-eve', month: 12, day: 31 },
          { slug: 'world-teachers-day', month: 10, day: 5 },
          { slug: 'world-childrens-day', month: 11, day: 20 },
          { slug: 'friendship-day', month: 7, day: 30 },
          { slug: 'international-womens-day', month: 3, day: 8 },
          { slug: 'international-yoga-day', month: 6, day: 21 },
        ];

        for (const { slug, month, day } of fixedChecks) {
          const res = ObservanceEngine.getDatesForObservance(slug, years);
          for (const y of years) {
            expect(res[y]).toEqual([{ year: y, month, day }]);
          }
        }
      });

      it('should resolve Easter Sunday correctly for 2025-2028 via Western Computus', () => {
        const years = [2025, 2026, 2027, 2028];
        const res = ObservanceEngine.getDatesForObservance('easter-sunday', years);

        expect(res[2025]).toEqual([{ year: 2025, month: 4, day: 20 }]);
        expect(res[2026]).toEqual([{ year: 2026, month: 4, day: 5 }]);
        expect(res[2027]).toEqual([{ year: 2027, month: 3, day: 28 }]);
        expect(res[2028]).toEqual([{ year: 2028, month: 4, day: 16 }]);
      });

      it('should resolve Good Friday correctly for 2025-2028 (2 days before Easter)', () => {
        const years = [2025, 2026, 2027, 2028];
        const res = ObservanceEngine.getDatesForObservance('good-friday', years);

        expect(res[2025]).toEqual([{ year: 2025, month: 4, day: 18 }]);
        expect(res[2026]).toEqual([{ year: 2026, month: 4, day: 3 }]);
        expect(res[2027]).toEqual([{ year: 2027, month: 3, day: 26 }]);
        expect(res[2028]).toEqual([{ year: 2028, month: 4, day: 14 }]);
      });

      it('should ensure existing core observances remain intact and unaltered', () => {
        expect(ObservanceEngine.getObservanceById('diwali')).toBeDefined();
        expect(ObservanceEngine.getObservanceById('chinese-new-year')).toBeDefined();
        expect(ObservanceEngine.getObservanceById('nowruz')).toBeDefined();
        expect(ObservanceEngine.getObservanceById('coptic-new-year')).toBeDefined();
        expect(ObservanceEngine.getObservanceById('coptic-christmas')).toBeDefined();
        expect(ObservanceEngine.getObservanceById('enkutatash')).toBeDefined();
        expect(ObservanceEngine.getObservanceById('genna')).toBeDefined();
      });
    });

    describe('Phase B Batch 2 Observance Verification', () => {
      const batch2Slugs = [
        'teachers-day-india',
        'childrens-day-india',
        'mahavir-jayanti',
        'buddha-purnima',
        'guru-nanak-jayanti',
        'vasant-panchami'
      ];

      it('should ensure all 6 Batch 2 observances exist with unique slugs', () => {
        const all = ObservanceEngine.getAllObservances();
        const allSlugs = all.map(o => o.id);
        const uniqueSlugs = new Set(allSlugs);

        expect(all.length).toBe(80);
        expect(uniqueSlugs.size).toBe(80);

        for (const slug of batch2Slugs) {
          const found = ObservanceEngine.getObservanceById(slug);
          expect(found, `Missing observance: ${slug}`).toBeDefined();
          expect(found?.id).toBe(slug);
        }
      });

      it('should resolve fixed Gregorian Indian observances correctly across 2025-2028', () => {
        const years = [2025, 2026, 2027, 2028];

        // Teachers' Day India: Sept 5
        const tdRes = ObservanceEngine.getDatesForObservance('teachers-day-india', years);
        for (const y of years) {
          expect(tdRes[y]).toEqual([{ year: y, month: 9, day: 5 }]);
        }

        // Children's Day India: Nov 14
        const cdRes = ObservanceEngine.getDatesForObservance('childrens-day-india', years);
        for (const y of years) {
          expect(cdRes[y]).toEqual([{ year: y, month: 11, day: 14 }]);
        }
      });

      it('should resolve Hindu / Jain / Buddhist / Sikh lunisolar observances accurately across 2025-2028', () => {
        const years = [2025, 2026, 2027, 2028];

        // Mahavir Jayanti (Chaitra Sud 13) - Exactly 1 canonical date per year
        const mjRes = ObservanceEngine.getDatesForObservance('mahavir-jayanti', years);
        expect(mjRes[2025]).toEqual([{ year: 2025, month: 4, day: 10 }]);
        expect(mjRes[2026]).toEqual([{ year: 2026, month: 3, day: 31 }]);
        expect(mjRes[2027]).toEqual([{ year: 2027, month: 4, day: 19 }]);
        expect(mjRes[2028]).toEqual([{ year: 2028, month: 4, day: 7 }]);

        // Buddha Purnima (Vaisakh Sud 15) - Exactly 1 canonical date per year
        const bpRes = ObservanceEngine.getDatesForObservance('buddha-purnima', years);
        expect(bpRes[2025]).toEqual([{ year: 2025, month: 5, day: 12 }]);
        expect(bpRes[2026]).toEqual([{ year: 2026, month: 5, day: 1 }]);
        expect(bpRes[2027]).toEqual([{ year: 2027, month: 5, day: 20 }]);
        expect(bpRes[2028]).toEqual([{ year: 2028, month: 5, day: 8 }]);

        // Guru Nanak Jayanti (Kartak Sud 15) - Exactly 1 canonical date per year
        const gnRes = ObservanceEngine.getDatesForObservance('guru-nanak-jayanti', years);
        expect(gnRes[2025]).toEqual([{ year: 2025, month: 11, day: 5 }]);
        expect(gnRes[2026]).toEqual([{ year: 2026, month: 11, day: 24 }]);
        expect(gnRes[2027]).toEqual([{ year: 2027, month: 11, day: 14 }]);
        expect(gnRes[2028]).toEqual([{ year: 2028, month: 11, day: 2 }]);

        // Vasant Panchami (Maha Sud 5) - Exactly 1 canonical date per year
        const vpRes = ObservanceEngine.getDatesForObservance('vasant-panchami', years);
        expect(vpRes[2025]).toEqual([{ year: 2025, month: 2, day: 2 }]);
        expect(vpRes[2026]).toEqual([{ year: 2026, month: 1, day: 23 }]);
        expect(vpRes[2027]).toEqual([{ year: 2027, month: 2, day: 11 }]);
        expect(vpRes[2028]).toEqual([{ year: 2028, month: 1, day: 31 }]);
      });

      it('should match Batch 2 observances on single-date lookups', () => {
        // Teachers' Day (India): Sept 5
        for (const y of [2025, 2026, 2027, 2028]) {
          const td = ObservanceEngine.getObservancesForDate({ year: y, month: 9, day: 5 });
          expect(td.some(o => o.id === 'teachers-day-india')).toBe(true);
        }

        // Children's Day (India): Nov 14
        for (const y of [2025, 2026, 2027, 2028]) {
          const cd = ObservanceEngine.getObservancesForDate({ year: y, month: 11, day: 14 });
          expect(cd.some(o => o.id === 'childrens-day-india')).toBe(true);
        }

        // Mahavir Jayanti
        expect(ObservanceEngine.getObservancesForDate({ year: 2025, month: 4, day: 10 }).some(o => o.id === 'mahavir-jayanti')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2026, month: 3, day: 31 }).some(o => o.id === 'mahavir-jayanti')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 4, day: 19 }).some(o => o.id === 'mahavir-jayanti')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 4, day: 7 }).some(o => o.id === 'mahavir-jayanti')).toBe(true);

        // Buddha Purnima
        expect(ObservanceEngine.getObservancesForDate({ year: 2025, month: 5, day: 12 }).some(o => o.id === 'buddha-purnima')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2026, month: 5, day: 1 }).some(o => o.id === 'buddha-purnima')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 5, day: 20 }).some(o => o.id === 'buddha-purnima')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 5, day: 8 }).some(o => o.id === 'buddha-purnima')).toBe(true);

        // Guru Nanak Jayanti
        expect(ObservanceEngine.getObservancesForDate({ year: 2025, month: 11, day: 5 }).some(o => o.id === 'guru-nanak-jayanti')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2026, month: 11, day: 24 }).some(o => o.id === 'guru-nanak-jayanti')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 11, day: 14 }).some(o => o.id === 'guru-nanak-jayanti')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 11, day: 2 }).some(o => o.id === 'guru-nanak-jayanti')).toBe(true);

        // Vasant Panchami
        expect(ObservanceEngine.getObservancesForDate({ year: 2025, month: 2, day: 2 }).some(o => o.id === 'vasant-panchami')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2026, month: 1, day: 23 }).some(o => o.id === 'vasant-panchami')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 2, day: 11 }).some(o => o.id === 'vasant-panchami')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 1, day: 31 }).some(o => o.id === 'vasant-panchami')).toBe(true);
        // Ensure second day in 2028 (Feb 1) is NOT matching Vasant Panchami
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 2, day: 1 }).some(o => o.id === 'vasant-panchami')).toBe(false);
      });
    });

    describe('Phase B Batch 3 Observance Verification (Regional New Years)', () => {
      const batch3Slugs = [
        'songkran',
        'ugadi',
        'gudi-padwa',
        'sinhala-and-tamil-new-year',
        'pohela-boishakh'
      ];

      it('should ensure all 5 Batch 3 observances exist with unique slugs in total 80 observances', () => {
        const all = ObservanceEngine.getAllObservances();
        const allSlugs = all.map(o => o.id);
        const uniqueSlugs = new Set(allSlugs);

        expect(all.length).toBe(80);
        expect(uniqueSlugs.size).toBe(80);

        for (const slug of batch3Slugs) {
          const found = ObservanceEngine.getObservanceById(slug);
          expect(found, `Missing observance: ${slug}`).toBeDefined();
          expect(found?.id).toBe(slug);
        }
      });

      it('should resolve Songkran (Thai New Year) across 2025-2028', () => {
        const years = [2025, 2026, 2027, 2028];
        const res = ObservanceEngine.getDatesForObservance('songkran', years);
        for (const y of years) {
          expect(res[y]).toEqual([{ year: y, month: 4, day: 13 }]);
        }
      });

      it('should resolve Ugadi and Gudi Padwa (Chaitra Sud 1) accurately across 2025-2028', () => {
        const years = [2025, 2026, 2027, 2028];

        // Ugadi (Telugu & Kannada New Year)
        const ugadiRes = ObservanceEngine.getDatesForObservance('ugadi', years);
        expect(ugadiRes[2025]).toEqual([{ year: 2025, month: 3, day: 30 }]);
        expect(ugadiRes[2026]).toEqual([{ year: 2026, month: 3, day: 19 }]);
        expect(ugadiRes[2027]).toEqual([{ year: 2027, month: 4, day: 7 }]);
        expect(ugadiRes[2028]).toEqual([{ year: 2028, month: 3, day: 27 }]);

        // Gudi Padwa (Marathi New Year)
        const gudiRes = ObservanceEngine.getDatesForObservance('gudi-padwa', years);
        expect(gudiRes[2025]).toEqual([{ year: 2025, month: 3, day: 30 }]);
        expect(gudiRes[2026]).toEqual([{ year: 2026, month: 3, day: 19 }]);
        expect(gudiRes[2027]).toEqual([{ year: 2027, month: 4, day: 7 }]);
        expect(gudiRes[2028]).toEqual([{ year: 2028, month: 3, day: 27 }]);
      });

      it('should resolve Sinhala and Tamil New Year across 2025-2028', () => {
        const years = [2025, 2026, 2027, 2028];
        const res = ObservanceEngine.getDatesForObservance('sinhala-and-tamil-new-year', years);
        for (const y of years) {
          expect(res[y]).toEqual([{ year: y, month: 4, day: 14 }]);
        }
      });

      it('should resolve Bengali New Year (Pohela Boishakh) across 2025-2028', () => {
        const years = [2025, 2026, 2027, 2028];
        const res = ObservanceEngine.getDatesForObservance('pohela-boishakh', years);
        for (const y of years) {
          expect(res[y]).toEqual([{ year: y, month: 4, day: 14 }]);
        }
      });

      it('should match Batch 3 observances on single-date lookups', () => {
        // Songkran: April 13
        for (const y of [2025, 2026, 2027, 2028]) {
          const songkran = ObservanceEngine.getObservancesForDate({ year: y, month: 4, day: 13 });
          expect(songkran.some(o => o.id === 'songkran')).toBe(true);
        }

        // Sinhala and Tamil New Year: April 14
        for (const y of [2025, 2026, 2027, 2028]) {
          const stny = ObservanceEngine.getObservancesForDate({ year: y, month: 4, day: 14 });
          expect(stny.some(o => o.id === 'sinhala-and-tamil-new-year')).toBe(true);
        }

        // Pohela Boishakh: April 14
        for (const y of [2025, 2026, 2027, 2028]) {
          const pb = ObservanceEngine.getObservancesForDate({ year: y, month: 4, day: 14 });
          expect(pb.some(o => o.id === 'pohela-boishakh')).toBe(true);
        }

        // Ugadi & Gudi Padwa single dates
        expect(ObservanceEngine.getObservancesForDate({ year: 2025, month: 3, day: 30 }).some(o => o.id === 'ugadi')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2025, month: 3, day: 30 }).some(o => o.id === 'gudi-padwa')).toBe(true);

        expect(ObservanceEngine.getObservancesForDate({ year: 2026, month: 3, day: 19 }).some(o => o.id === 'ugadi')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2026, month: 3, day: 19 }).some(o => o.id === 'gudi-padwa')).toBe(true);

        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 4, day: 7 }).some(o => o.id === 'ugadi')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 4, day: 7 }).some(o => o.id === 'gudi-padwa')).toBe(true);

        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 3, day: 27 }).some(o => o.id === 'ugadi')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 3, day: 27 }).some(o => o.id === 'gudi-padwa')).toBe(true);
      });

      it('should match Chinese observances accurately across 2025-2028 with no leap-month duplicates', () => {
        const years = [2025, 2026, 2027, 2028];
        // Independently verified against Hong Kong Observatory tables (T2025e–T2028e)
        const expected: Record<string, Record<number, GregorianDate[]>> = {
          'chinese-new-year': {
            2025: [{ year: 2025, month: 1, day: 29 }],
            2026: [{ year: 2026, month: 2, day: 17 }],
            2027: [{ year: 2027, month: 2, day: 6 }],
            2028: [{ year: 2028, month: 1, day: 26 }],
          },
          'lantern-festival': {
            2025: [{ year: 2025, month: 2, day: 12 }],
            2026: [{ year: 2026, month: 3, day: 3 }],
            2027: [{ year: 2027, month: 2, day: 20 }],
            2028: [{ year: 2028, month: 2, day: 9 }],
          },
          'dragon-boat-festival': {
            2025: [{ year: 2025, month: 5, day: 31 }],
            2026: [{ year: 2026, month: 6, day: 19 }],
            2027: [{ year: 2027, month: 6, day: 9 }],
            2028: [{ year: 2028, month: 5, day: 28 }],
          },
          'mid-autumn-festival': {
            2025: [{ year: 2025, month: 10, day: 6 }],
            2026: [{ year: 2026, month: 9, day: 25 }],
            2027: [{ year: 2027, month: 9, day: 15 }],
            2028: [{ year: 2028, month: 10, day: 3 }],
          },
          'double-ninth-festival': {
            2025: [{ year: 2025, month: 10, day: 29 }],
            2026: [{ year: 2026, month: 10, day: 18 }],
            2027: [{ year: 2027, month: 10, day: 8 }],
            2028: [{ year: 2028, month: 10, day: 26 }],
          },
        };

        for (const [slug, yearMap] of Object.entries(expected)) {
          const actual = ObservanceEngine.getDatesForObservance(slug, years);
          expect(actual, slug).toEqual(yearMap);
        }

        // Single-date positive and negative checks for reported 2027 dates & 2028 leap 5th month
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 2, day: 6 }, 'chinese').some(o => o.id === 'chinese-new-year')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 2, day: 7 }, 'chinese').some(o => o.id === 'chinese-new-year')).toBe(false);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 2, day: 20 }, 'chinese').some(o => o.id === 'lantern-festival')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2027, month: 2, day: 21 }, 'chinese').some(o => o.id === 'lantern-festival')).toBe(false);
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 5, day: 28 }, 'chinese').some(o => o.id === 'dragon-boat-festival')).toBe(true);
        expect(ObservanceEngine.getObservancesForDate({ year: 2028, month: 6, day: 27 }, 'chinese').some(o => o.id === 'dragon-boat-festival')).toBe(false);
      });

      it('should ensure existing regional and cultural new years remain unchanged', () => {
        // Chinese New Year
        const cny = ObservanceEngine.getDatesForObservance('chinese-new-year', [2026]);
        expect(cny[2026]).toEqual([{ year: 2026, month: 2, day: 17 }]);

        // Nowruz (Persian New Year)
        const nowruz = ObservanceEngine.getDatesForObservance('nowruz', [2026]);
        expect(nowruz[2026]).toEqual([{ year: 2026, month: 3, day: 21 }]);

        // Coptic & Ethiopian New Year
        const coptic = ObservanceEngine.getDatesForObservance('coptic-new-year', [2026]);
        expect(coptic[2026]).toEqual([{ year: 2026, month: 9, day: 11 }]);
        const enkutatash = ObservanceEngine.getDatesForObservance('enkutatash', [2026]);
        expect(enkutatash[2026]).toEqual([{ year: 2026, month: 9, day: 11 }]);

        // Bestu Varas (Gujarati New Year)
        const bestuVaras = ObservanceEngine.getDatesForObservance('bestu-varas', [2026]);
        expect(bestuVaras[2026]).toEqual([{ year: 2026, month: 11, day: 10 }]);

        // Islamic New Year
        const islamicNY = ObservanceEngine.getDatesForObservance('islamic-new-year', [2026]);
        expect(islamicNY[2026]).toEqual([{ year: 2026, month: 6, day: 16 }]);

        // Rosh Hashanah
        const roshHashanah = ObservanceEngine.getDatesForObservance('rosh-hashanah', [2026]);
        expect(roshHashanah[2026]).toEqual([{ year: 2026, month: 9, day: 12 }]);
      });
    });

    describe('Phase 4B: Discovery Architecture Verification', () => {
      describe('Bidirectional Related Observances', () => {
        it('should ensure Ganesh Chaturthi and Anant Chaturdashi link bidirectionally', () => {
          const ganeshRel = ObservanceEngine.getRelatedObservances('ganesh-chaturthi');
          const anantRel = ObservanceEngine.getRelatedObservances('anant-chaturdashi');

          expect(ganeshRel.some(o => o.id === 'anant-chaturdashi')).toBe(true);
          expect(anantRel.some(o => o.id === 'ganesh-chaturthi')).toBe(true);
        });

        it('should ensure Navaratri and Dussehra link bidirectionally', () => {
          const navaRel = ObservanceEngine.getRelatedObservances('navaratri');
          const dussRel = ObservanceEngine.getRelatedObservances('dussehra');

          expect(navaRel.some(o => o.id === 'dussehra')).toBe(true);
          expect(dussRel.some(o => o.id === 'navaratri')).toBe(true);
        });

        it('should ensure Karwa Chauth and Diwali link bidirectionally', () => {
          const karvaRel = ObservanceEngine.getRelatedObservances('karva-chauth');
          const diwaliRel = ObservanceEngine.getRelatedObservances('diwali');

          expect(karvaRel.some(o => o.id === 'diwali')).toBe(true);
          expect(diwaliRel.some(o => o.id === 'karva-chauth')).toBe(true);
        });

        it('should ensure Good Friday and Easter Sunday link bidirectionally', () => {
          const gfRel = ObservanceEngine.getRelatedObservances('good-friday');
          const easterRel = ObservanceEngine.getRelatedObservances('easter-sunday');

          expect(gfRel.some(o => o.id === 'easter-sunday')).toBe(true);
          expect(easterRel.some(o => o.id === 'good-friday')).toBe(true);
        });

        it('should ensure Christmas and Christmas Eve link bidirectionally', () => {
          const xEveRel = ObservanceEngine.getRelatedObservances('christmas-eve');
          const xMasRel = ObservanceEngine.getRelatedObservances('christmas');

          expect(xEveRel.some(o => o.id === 'christmas')).toBe(true);
          expect(xMasRel.some(o => o.id === 'christmas-eve')).toBe(true);
        });

        it('should ensure all returned related observances are registered, valid, and exclude self', () => {
          const all = ObservanceEngine.getAllObservances();
          const allIdSet = new Set(all.map(o => o.id));

          for (const obs of all) {
            const related = ObservanceEngine.getRelatedObservances(obs.id);
            const seen = new Set<string>();

            for (const rel of related) {
              expect(allIdSet.has(rel.id), `Invalid related observance ${rel.id} for ${obs.id}`).toBe(true);
              expect(rel.id).not.toBe(obs.id);
              expect(seen.has(rel.id), `Duplicate related observance ${rel.id} for ${obs.id}`).toBe(false);
              seen.add(rel.id);
            }
          }
        });
      });

      describe('Tradition / Category Hub Discovery', () => {
        it('should define all 6 required tradition categories with metadata', () => {
          expect(OBSERVANCE_CATEGORIES.length).toBe(6);
          const expectedIds = ['hindu', 'islamic', 'jewish', 'persian', 'christian', 'national'];
          expect(OBSERVANCE_CATEGORIES.map(c => c.id)).toEqual(expectedIds);

          for (const cat of OBSERVANCE_CATEGORIES) {
            expect(cat.name.en).toBeDefined();
            expect(cat.name.hi).toBeDefined();
            expect(cat.name.gu).toBeDefined();
            expect(cat.shortDescription.en).toBeDefined();
            expect(cat.shortDescription.hi).toBeDefined();
            expect(cat.shortDescription.gu).toBeDefined();
            expect(cat.icon).toBeDefined();

            const info = getCategoryInfo(cat.id);
            expect(info).toBeDefined();
            expect(info?.id).toBe(cat.id);
          }
        });

        it('should resolve non-empty observances for each of the 6 tradition categories', () => {
          for (const cat of OBSERVANCE_CATEGORIES) {
            const observances = getObservancesForCategory(cat.id);
            expect(observances.length, `Category ${cat.id} has no observances`).toBeGreaterThan(0);

            // Verify that every observance belongs to the registered list
            const allIdSet = new Set(ObservanceEngine.getAllObservances().map(o => o.id));
            for (const obs of observances) {
              expect(allIdSet.has(obs.id)).toBe(true);
            }
          }
        });

        it('should correctly filter Hindu observances', () => {
          const hinduObs = getObservancesForCategory('hindu');
          expect(hinduObs.some(o => o.id === 'diwali')).toBe(true);
          expect(hinduObs.some(o => o.id === 'janmashtami')).toBe(true);
          expect(hinduObs.some(o => o.id === 'ganesh-chaturthi')).toBe(true);
          expect(hinduObs.some(o => o.id === 'eid-al-fitr')).toBe(false);
          expect(hinduObs.some(o => o.id === 'rosh-hashanah')).toBe(false);
        });

        it('should correctly filter Islamic observances', () => {
          const islamicObs = getObservancesForCategory('islamic');
          expect(islamicObs.some(o => o.id === 'eid-al-fitr')).toBe(true);
          expect(islamicObs.some(o => o.id === 'eid-al-adha')).toBe(true);
          expect(islamicObs.some(o => o.id === 'islamic-new-year')).toBe(true);
          expect(islamicObs.some(o => o.id === 'diwali')).toBe(false);
        });

        it('should correctly filter Jewish observances', () => {
          const jewishObs = getObservancesForCategory('jewish');
          expect(jewishObs.some(o => o.id === 'rosh-hashanah')).toBe(true);
          expect(jewishObs.some(o => o.id === 'yom-kippur')).toBe(true);
          expect(jewishObs.some(o => o.id === 'pesach')).toBe(true);
          expect(jewishObs.some(o => o.id === 'christmas')).toBe(false);
        });

        it('should correctly filter Persian observances', () => {
          const persianObs = getObservancesForCategory('persian');
          expect(persianObs.some(o => o.id === 'nowruz')).toBe(true);
          expect(persianObs.some(o => o.id === 'shab-e-yalda')).toBe(true);
        });

        it('should correctly filter Christian observances', () => {
          const christianObs = getObservancesForCategory('christian');
          expect(christianObs.some(o => o.id === 'christmas')).toBe(true);
          expect(christianObs.some(o => o.id === 'easter-sunday')).toBe(true);
          expect(christianObs.some(o => o.id === 'good-friday')).toBe(true);
          expect(christianObs.some(o => o.id === 'coptic-christmas')).toBe(true);
          expect(christianObs.some(o => o.id === 'genna')).toBe(true);
        });

        it('should correctly filter National & International observances', () => {
          const natObs = getObservancesForCategory('national');
          expect(natObs.some(o => o.id === 'republic-day-india')).toBe(true);
          expect(natObs.some(o => o.id === 'independence-day-india')).toBe(true);
          expect(natObs.some(o => o.id === 'gandhi-jayanti')).toBe(true);
          expect(natObs.some(o => o.id === 'international-day-peace')).toBe(true);
        });
      });
    });
  });
});

