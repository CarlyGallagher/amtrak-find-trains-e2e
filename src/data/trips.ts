import { daysFromToday } from '@utils/dates';
import { STATIONS, type Station } from './stations';
import type { TravelerCounts } from './travelers';

/** One leg of a trip: where from, where to, and when. */
export interface TripLegSearch {
  readonly from: Station;
  readonly to: Station;
  readonly departDate: Date;
}

/** Everything needed to fill in a Find Trains search. */
export interface TripSearch extends TripLegSearch {
  /** Present for round trips; omitted for one-way. */
  readonly returnDate?: Date;
  /** Travelers added on top of the default single adult. */
  readonly extraTravelers?: TravelerCounts;
}

/** Default departure: far enough ahead to be bookable, near enough to be in the first months shown. */
export const DEFAULT_DEPART_IN_DAYS = 14;

/**
 * Test data builder: a valid one-way New York -> Washington trip departing in
 * DEFAULT_DEPART_IN_DAYS. Override only what a test cares about, e.g.
 * buildTrip({ returnDate: daysFromToday(17) }).
 */
export function buildTrip(overrides: Partial<TripSearch> = {}): TripSearch {
  return {
    from: STATIONS.newYork,
    to: STATIONS.washington,
    departDate: daysFromToday(DEFAULT_DEPART_IN_DAYS),
    ...overrides,
  };
}
