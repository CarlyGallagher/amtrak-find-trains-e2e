/** A station as the booking widget presents it. */
export interface Station {
  /** Official Amtrak station code; suggestions end with it, e.g. "... (NYP)". */
  readonly code: string;
  /** What a user types into the From/To box to find this station. */
  readonly searchText: string;
}

export const STATIONS = {
  newYork: { code: 'NYP', searchText: 'New York' },
  washington: { code: 'WAS', searchText: 'Washington' },
  philadelphia: { code: 'PHL', searchText: 'Philadelphia' },
  boston: { code: 'BOS', searchText: 'Boston' },
  middletownPA: { code: 'MID', searchText: 'Middletown, PA' },
} as const satisfies Record<string, Station>;
