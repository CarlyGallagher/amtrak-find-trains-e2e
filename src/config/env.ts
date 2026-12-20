import 'dotenv/config';

/**
 * Single source of truth for runtime configuration.
 * Reads from process.env (populated from .env by dotenv) and applies safe defaults.
 */

const toInt = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const toBool = (value: string | undefined, fallback: boolean): boolean =>
  value === undefined ? fallback : value.toLowerCase() === 'true';

export const env = {
  baseUrl: process.env.BASE_URL ?? 'https://www.amtrak.com',
  workers: toInt(process.env.WORKERS, 1),
  retries: toInt(process.env.RETRIES, process.env.CI ? 1 : 0),
  headed: toBool(process.env.HEADED, false),
  isCI: Boolean(process.env.CI),
  /** Browser locale/timezone. Pinned so "today" in the date picker is predictable. */
  locale: 'en-US',
  timezoneId: 'America/New_York',
} as const;
