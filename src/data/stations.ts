/** A station as the booking widget presents it. */
export interface Station {
  /** Official Amtrak station code; suggestions end with it, e.g. "... (NYP)". */
  readonly code: string;
  /** What a user types into the From/To box to find this station. */
  readonly searchText: string;
  /** City shown on the selected-station display, e.g. "New York, NY". */
  readonly city: string;
}

export const STATIONS = {
  newYork: { code: 'NYP', searchText: 'New York', city: 'New York, NY' },
  washington: { code: 'WAS', searchText: 'Washington', city: 'Washington, DC' },
} as const satisfies Record<string, Station>;
