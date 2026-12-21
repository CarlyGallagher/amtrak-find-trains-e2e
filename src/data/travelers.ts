/** Passenger types offered by the Find Trains traveler selector. */
export type TravelerType = 'adult' | 'senior' | 'youth' | 'child' | 'infant';

/** Travelers to add, by type, e.g. { senior: 1, child: 2 }. */
export type TravelerCounts = Partial<Record<TravelerType, number>>;
