import { env } from '@config/env';

/**
 * Date helpers. Tests express dates relative to "today" so they never go stale.
 * "Today" is computed in the browser's timezone (env.timezoneId), not the
 * machine's, so test code and the site's calendar always agree.
 */

/** Returns a date `days` after today (negative for the past), at local noon. */
export function daysFromToday(days: number): Date {
  const nowInSiteTz = new Date(new Date().toLocaleString('en-US', { timeZone: env.timezoneId }));
  const result = new Date(
    nowInSiteTz.getFullYear(),
    nowInSiteTz.getMonth(),
    nowInSiteTz.getDate(),
    12,
  );
  result.setDate(result.getDate() + days);
  return result;
}

/** Accessible name of a calendar day cell, e.g. "Saturday, January 2, 2027". */
export function toCalendarLabel(date: Date): string {
  return date.toLocaleDateString(env.locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Calendar month heading for a date, e.g. "January 2027". */
export function toMonthHeading(date: Date): string {
  return date.toLocaleDateString(env.locale, { month: 'long', year: 'numeric' });
}

/** Date as the search service receives it, e.g. "2027-01-02T00:00:00". */
export function toApiDateTime(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00`;
}

/** Value the Depart/Return Date box shows once a date is picked, e.g. "1/2/2027". */
export function toFieldValue(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}
