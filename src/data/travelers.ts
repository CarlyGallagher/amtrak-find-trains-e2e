/** Passenger types offered by the Find Trains traveler selector. */
export type TravelerType = 'adult' | 'senior' | 'youth' | 'child' | 'infant';

/** Travelers to add, by type, e.g. { senior: 1, child: 2 }. */
export type TravelerCounts = Partial<Record<TravelerType, number>>;

/** A group of travelers for a data-driven test. Counts are added to the default adult. */
export interface TravelerGroup {
  readonly description: string;
  readonly add: TravelerCounts;
  /** Total the traveler button shows, infants included. */
  readonly total: number;
}

/**
 * Groups of 9 non-infant travelers. Amtrak asks groups of 9 to 14 to call, so
 * online booking is blocked. Infants are not counted toward this limit.
 */
export const GROUPS_OVER_ONLINE_LIMIT: readonly TravelerGroup[] = [
  { description: '9 adults', add: { adult: 8 }, total: 9 },
  {
    description: '1 adult + 4 seniors + 2 youths + 2 children',
    add: { senior: 4, youth: 2, child: 2 },
    total: 9,
  },
  { description: '8 adults + 1 child', add: { adult: 7, child: 1 }, total: 9 },
  { description: '7 adults + 1 youth + 1 child', add: { adult: 6, youth: 1, child: 1 }, total: 9 },
  { description: '1 adult + 8 children', add: { child: 8 }, total: 9 },
  { description: '1 adult + 8 youths', add: { youth: 8 }, total: 9 },
];

/** One adult with the most minors that can still book online. */
export const ONE_ADULT_WITH_MINORS: readonly TravelerGroup[] = [
  { description: '1 adult + 7 children', add: { child: 7 }, total: 8 },
  { description: '1 adult + 7 youths', add: { youth: 7 }, total: 8 },
  { description: '1 adult + 8 infants', add: { infant: 8 }, total: 9 },
  {
    description: '1 adult + 3 youths + 3 children + 2 infants',
    add: { youth: 3, child: 3, infant: 2 },
    total: 9,
  },
];
