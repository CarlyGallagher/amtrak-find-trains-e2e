import type { TravelerType } from '@components/TravelerSelector';
import type { Station } from './stations';

/** Everything needed to fill in a Find Trains search. */
export interface TripSearch {
  readonly from: Station;
  readonly to: Station;
  readonly departDate: Date;
  /** Present for round trips; omitted for one-way. */
  readonly returnDate?: Date;
  /** Travelers added on top of the default single adult. */
  readonly extraTravelers?: Partial<Record<TravelerType, number>>;
}
