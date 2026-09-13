/**
 * Centralized dynamic rolling year configuration.
 *
 * Defaults to the current build environment year (e.g. 2026),
 * and can be deterministically overridden via BUILD_ANCHOR_YEAR
 * for testing and snapshot reproducibility.
 */
export const BUILD_ANCHOR_YEAR: number | undefined = process.env.BUILD_ANCHOR_YEAR
  ? parseInt(process.env.BUILD_ANCHOR_YEAR, 10)
  : undefined;

export const BUILD_YEAR: number = BUILD_ANCHOR_YEAR ?? new Date().getFullYear();

export const SUPPORTED_YEAR_OFFSETS = [-1, 0, 1, 2] as const;

export type SupportedYearOffset = typeof SUPPORTED_YEAR_OFFSETS[number];

export const SUPPORTED_YEARS: number[] = SUPPORTED_YEAR_OFFSETS.map(
  (offset) => BUILD_YEAR + offset
);

export function getSupportedYears(baseYear: number = BUILD_YEAR): number[] {
  return SUPPORTED_YEAR_OFFSETS.map((offset) => baseYear + offset);
}
