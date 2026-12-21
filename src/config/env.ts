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
  /**
   * One retry absorbs rare live-site/browser hiccups; a test that passes only on
   * retry is labelled "flaky" in the report, so problems stay visible.
   */
  retries: toInt(process.env.RETRIES, 1),
  headed: toBool(process.env.HEADED, false),
  isCI: Boolean(process.env.CI),
  /**
   * Allow tests that submit a search. Off by default: amtrak.com's bot protection
   * rejects searches from automated browsers. Enable only on an environment that
   * allowlists test traffic (e.g. staging).
   */
  submitSearch: toBool(process.env.SUBMIT_SEARCH, false),
  /** Browser locale/timezone. Pinned so "today" in the date picker is predictable. */
  locale: 'en-US',
  timezoneId: 'America/New_York',
} as const;
