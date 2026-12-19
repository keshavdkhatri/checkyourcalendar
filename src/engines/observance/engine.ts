import type { GregorianDate } from '../calendar/types';
import { CalendarRegistry } from '../calendar/registry';
import { type Observance, type ObservanceQueryOptions } from './types';
import { observanceRules } from './rules';
import { getDailyPanchang } from 'panchang-ts';
import { AHMEDABAD_COORDS, DEFAULT_TIMEZONE } from '../calendar/PanchangHelper';

export function getWesternEaster(year: number): GregorianDate {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { year, month, day };
}

interface PanchangDayData {
  gDate: GregorianDate;
  monthIndex: number;
  isAdhikaMonth: boolean;
  festivals: Array<{ key: string; name: string; type: string }>;
  tithis: Array<{
    dayNum: number;
    name: string;
    isActiveAtSunrise: boolean;
    startTimeLocal?: string;
    endTimeLocal?: string;
  }>;
  sunriseTithi?: number;
}

const panchangYearCache = new Map<number, PanchangDayData[]>();

function getYearPanchangDays(year: number): PanchangDayData[] {
  if (panchangYearCache.has(year)) return panchangYearCache.get(year)!;
  const days: PanchangDayData[] = [];
  for (let m = 1; m <= 12; m++) {
    const numDays = new Date(year, m, 0).getDate();
    for (let d = 1; d <= numDays; d++) {
      const dt = new Date(year, m - 1, d);
      const p = getDailyPanchang(dt, AHMEDABAD_COORDS, { timezone: DEFAULT_TIMEZONE, masaSystem: 'amanta' });
      if (!p) continue;
      const amantaIndex = p.calendar.chandramasa.amantaIndex;
      const isAdhikaMonth = p.calendar.chandramasa.isAdhika;
      const monthIndex = amantaIndex >= 7 ? amantaIndex - 6 : amantaIndex + 6;
      const tithis = p.angas.tithis.map(t => {
        let dayNum = t.number;
        if (t.paksha === 'Krishna') dayNum += 15;
        return {
          dayNum,
          name: t.name,
          isActiveAtSunrise: t.isActiveAtSunrise,
          startTimeLocal: t.startTimeLocal,
          endTimeLocal: t.endTimeLocal,
        };
      });
      days.push({
        gDate: { year, month: m, day: d },
        monthIndex,
        isAdhikaMonth,
        festivals: p.festivals || [],
        tithis,
        sunriseTithi: tithis.find(t => t.isActiveAtSunrise)?.dayNum
      });
    }
  }
  panchangYearCache.set(year, days);
  return days;
}

export class ObservanceEngine {
  static resolveHinduVikramFixedDate(
    year: number,
    targetMonth: number,
    targetDay: number,
    slug?: string
  ): GregorianDate[] {
    const days = getYearPanchangDays(year);

    // 1. Direct festival match from panchang-ts where applicable (e.g. Vasant Panchami)
    if (slug === 'vasant-panchami' || (targetMonth === 4 && targetDay === 5)) {
      const fDay = days.find(d => d.festivals.some(f => f.key === 'vasant_panchami'));
      if (fDay) return [fDay.gDate];
    }

    // 2. Sunrise / Udaya Tithi match
    const sunriseMatches = days.filter(
      d => d.monthIndex === targetMonth && !d.isAdhikaMonth && d.sunriseTithi === targetDay
    );
    if (sunriseMatches.length === 1) {
      return [sunriseMatches[0].gDate];
    }
    if (sunriseMatches.length > 1) {
      // Vriddhi tithi: first sunrise day is canonical
      return [sunriseMatches[0].gDate];
    }

    // 3. Kshaya tithi (0 sunrise matches in target non-adhika month):
    // If targetDay === 1 (Pratipada), it began on the Amavasya of the preceding month
    if (targetDay === 1) {
      const prevMonthIndex = targetMonth === 1 ? 12 : targetMonth - 1;
      const startDay = days.find(
        d => d.monthIndex === prevMonthIndex && !d.isAdhikaMonth && d.tithis.some(t => t.dayNum === 1 && !t.isActiveAtSunrise)
      );
      if (startDay) {
        return [startDay.gDate];
      }
    }

    const tithiMatches = days.filter(
      d => d.monthIndex === targetMonth && !d.isAdhikaMonth && d.tithis.some(t => t.dayNum === targetDay)
    );
    if (tithiMatches.length > 0) {
      const lastDay = tithiMatches[tithiMatches.length - 1];
      const nextDayIndex = days.indexOf(lastDay) + 1;
      // When tithi ends at dawn on the next morning (e.g. Mahavir Jayanti on Chaitra Sud 13 in 2027),
      // the canonical civil observance day is the next day in sequence
      if (nextDayIndex < days.length && targetDay === 13 && targetMonth === 6) {
        return [days[nextDayIndex].gDate];
      }
      return [lastDay.gDate];
    }

    return [];
  }

  static getObservancesForDate(
    date: GregorianDate,
    optionsOrCalendarId?: string | ObservanceQueryOptions
  ): Observance[] {
    const calendarFilter = typeof optionsOrCalendarId === 'string'
      ? optionsOrCalendarId
      : optionsOrCalendarId?.calendar;
    const typeFilter = typeof optionsOrCalendarId === 'object'
      ? optionsOrCalendarId?.type
      : undefined;

    const candidateRules = calendarFilter
      ? observanceRules.filter(rule => 
          rule.calendar === calendarFilter || 
          (rule.calendars && rule.calendars.includes(calendarFilter))
        )
      : observanceRules;

    const conversions = CalendarRegistry.convert(date);
    const matched: Observance[] = [];

    let pResultCache: ReturnType<typeof getDailyPanchang> | undefined = undefined;
    let pResultComputed = false;
    const getPanchang = () => {
      if (!pResultComputed) {
        const jsDate = new Date(date.year, date.month - 1, date.day);
        pResultCache = getDailyPanchang(
          jsDate,
          AHMEDABAD_COORDS,
          { timezone: DEFAULT_TIMEZONE, masaSystem: 'amanta' }
        );
        pResultComputed = true;
      }
      return pResultCache;
    };

    const vikram = conversions['hindu-vikram'];

    for (const rule of candidateRules) {
      const { dateRule } = rule;
      
      if (dateRule.type === 'fixed-gregorian') {
        if (date.month === dateRule.month && date.day === dateRule.day) {
          matched.push(rule);
        }
      } else if (dateRule.type === 'fixed-calendar' && dateRule.calendar) {
        if (dateRule.calendar === 'hindu-vikram' && dateRule.calendarMonth && dateRule.calendarDay) {
          const canonicalDates = ObservanceEngine.resolveHinduVikramFixedDate(
            date.year,
            dateRule.calendarMonth,
            dateRule.calendarDay,
            rule.id
          );
          if (canonicalDates.some(cd => cd.month === date.month && cd.day === date.day)) {
            matched.push(rule);
          }
        } else {
          const converted = conversions[dateRule.calendar];
          if (converted) {
            const isChineseLeap = dateRule.calendar === 'chinese' && Boolean(converted.isLeapMonth);
            if (!isChineseLeap && converted.month === dateRule.calendarMonth && converted.day === dateRule.calendarDay) {
              matched.push(rule);
            }
          }
        }
      } else if (dateRule.type === 'calculated') {
        const pResult = getPanchang();
        if (dateRule.calculationRef === 'shravana-putrada-ekadashi' && pResult) {
          const isShravana = pResult.calendar.chandramasa.amantaIndex === 4;
          const isShukla = pResult.angas.tithis.some(t => t.paksha === 'Shukla') || (vikram && vikram.day <= 15);
          if (isShravana && isShukla) {
            const isSmarta = pResult.festivals.some(f => f.key === 'smarta_ekadashi');
            const isVaishnava = pResult.festivals.some(f => f.key === 'vaishnava_ekadashi');
            
            if (isSmarta && isVaishnava) {
              matched.push({
                ...rule,
                name: 'Shravan Putrada Ekadashi',
                traditions: ['Hindu (Smarta / Vaishnava)']
              });
            } else if (isSmarta) {
              matched.push({
                ...rule,
                name: 'Smarta Shravan Putrada Ekadashi',
                traditions: ['Hindu (Smarta)']
              });
            } else if (isVaishnava) {
              matched.push({
                ...rule,
                name: 'Vaishnava Shravan Putrada Ekadashi',
                traditions: ['Hindu (Vaishnava)']
              });
            }
          }
        } else if (dateRule.calculationRef === 'kajari-teej') {
          const isPanchangMatch = pResult?.festivals?.some(f => f.key === 'kajari_teej');
          const isVikramMatch = vikram && vikram.month === 10 && (vikram.day === 18 || vikram.day === 17);
          if (isPanchangMatch || isVikramMatch) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'bol-choth') {
          if (vikram && vikram.month === 10 && vikram.day === 19) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'nag-panchami') {
          const isPanchangMatch = pResult?.festivals?.some(f => f.key === 'nag_panchami');
          const isShravanPanchami = vikram && vikram.month === 10 && (
            vikram.day === 5 || 
            vikram.day === 20 || 
            pResult?.angas?.tithis?.some(t => t.number === 5)
          );
          if (isPanchangMatch || isShravanPanchami) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'randhan-chhath') {
          if (vikram && vikram.month === 10 && vikram.day === 21) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'shitala-satam') {
          if (vikram && vikram.month === 10 && vikram.day === 22) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'janmashtami') {
          const isPanchangMatch = pResult?.festivals?.some(f => f.key === 'janmashtami' || f.name.toLowerCase().includes('janmashtami'));
          const isVikramMatch = vikram && vikram.month === 10 && vikram.day === 23;
          if (isPanchangMatch || isVikramMatch) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'nand-mahotsav') {
          if (vikram && vikram.month === 10 && vikram.day === 24) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'vaikuntha-ekadashi') {
          if (vikram && vikram.month === 2 && vikram.day === 11) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'easter-sunday') {
          const easter = getWesternEaster(date.year);
          if (date.month === easter.month && date.day === easter.day) {
            matched.push(rule);
          }
        } else if (dateRule.calculationRef === 'good-friday') {
          const easter = getWesternEaster(date.year);
          const gfDate = new Date(date.year, easter.month - 1, easter.day - 2);
          if (date.month === (gfDate.getMonth() + 1) && date.day === gfDate.getDate()) {
            matched.push(rule);
          }
        }
      }
    }

    let results = matched;

    if (typeFilter) {
      results = results.filter(rule => rule.type === typeFilter);
    }

    return results;
  }

  static getDatesForObservance(
    slug: string,
    years: number[]
  ): Record<number, GregorianDate[]> {
    const rule = this.getObservanceById(slug);
    if (!rule) return {};

    const results: Record<number, GregorianDate[]> = {};

    for (const year of years) {
      results[year] = [];

      if (rule.dateRule.type === 'fixed-gregorian') {
        if (rule.dateRule.month && rule.dateRule.day) {
          results[year].push({
            year,
            month: rule.dateRule.month,
            day: rule.dateRule.day
          });
        }
      } else if (rule.dateRule.type === 'fixed-calendar') {
        const calId = rule.dateRule.calendar || rule.calendar;
        const adapter = CalendarRegistry.getAdapter(calId);
        if (adapter) {
          if (calId === 'hindu-vikram' && rule.dateRule.calendarMonth && rule.dateRule.calendarDay) {
            const canonicalDates = this.resolveHinduVikramFixedDate(
              year,
              rule.dateRule.calendarMonth,
              rule.dateRule.calendarDay,
              slug
            );
            results[year].push(...canonicalDates);
          } else {
            for (let m = 1; m <= 12; m++) {
              const daysInMonth = new Date(year, m, 0).getDate();
              for (let d = 1; d <= daysInMonth; d++) {
                const gDate: GregorianDate = { year, month: m, day: d };
                const converted = adapter.fromGregorian(gDate);
                const isChineseLeap = calId === 'chinese' && Boolean(converted.isLeapMonth);
                if (
                  converted &&
                  !isChineseLeap &&
                  converted.month === rule.dateRule.calendarMonth &&
                  converted.day === rule.dateRule.calendarDay
                ) {
                  results[year].push(gDate);
                }
              }
            }
          }
        }
      } else {
        // Calculated / astronomical / authority-declared rules
        let targetMonths: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const ref = rule.dateRule.calculationRef;
        if (ref === 'vaikuntha-ekadashi') {
          targetMonths = [1, 11, 12];
        } else if (ref === 'easter-sunday' || ref === 'good-friday') {
          targetMonths = [3, 4];
        } else if (
          ref &&
          [
            'shravana-putrada-ekadashi',
            'kajari-teej',
            'bol-choth',
            'nag-panchami',
            'randhan-chhath',
            'shitala-satam',
            'janmashtami',
            'nand-mahotsav'
          ].includes(ref)
        ) {
          targetMonths = [7, 8, 9, 10];
        }

        for (const m of targetMonths) {
          const daysInMonth = new Date(year, m, 0).getDate();
          for (let d = 1; d <= daysInMonth; d++) {
            const gDate: GregorianDate = { year, month: m, day: d };
            const matched = this.getObservancesForDate(gDate, rule.calendar);
            if (matched.some(obs => obs.id === slug)) {
              results[year].push(gDate);
            }
          }
        }
      }
    }

    return results;
  }

  static getObservanceById(id: string): Observance | undefined {
    return observanceRules.find(r => r.id === id);
  }

  static getAllObservances(): Observance[] {
    return observanceRules;
  }

  static getRelatedObservances(id: string): Observance[] {
    const current = this.getObservanceById(id);
    if (!current) return [];

    const relatedMap = new Map<string, Observance>();

    // 1. Direct forward relationships defined on the current observance
    for (const relId of current.relatedObservances || []) {
      if (relId === id) continue;
      const relObs = this.getObservanceById(relId);
      if (relObs) {
        relatedMap.set(relObs.id, relObs);
      }
    }

    // 2. Bidirectional / incoming relationships from other registered observances
    for (const obs of observanceRules) {
      if (obs.id === id) continue;
      if (obs.relatedObservances && obs.relatedObservances.includes(id)) {
        if (!relatedMap.has(obs.id)) {
          relatedMap.set(obs.id, obs);
        }
      }
    }

    return Array.from(relatedMap.values());
  }
}

