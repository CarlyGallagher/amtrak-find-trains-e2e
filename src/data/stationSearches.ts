import type { PlaywrightWorkerOptions } from '@playwright/test';
import { STATIONS } from './stations';

/**
 * Station-search inputs and what they should find. Used by data-driven tests:
 * add a case here to cover a new input format, no test code needed.
 */
export interface StationSearchCase {
  /** How the user phrases the search, used in the test title. */
  readonly description: string;
  /** Text typed into the From box. */
  readonly query: string;
  /** Station codes that must appear among the suggestions. */
  readonly expectedCodes: readonly string[];
}

const PHL = STATIONS.philadelphia.code;

export const SEARCHES_THAT_FIND_STATIONS: readonly StationSearchCase[] = [
  { description: 'city name', query: 'Philadelphia', expectedCodes: [PHL] },
  { description: 'city and state', query: 'Philadelphia, PA', expectedCodes: [PHL] },
  { description: 'lowercase text', query: 'philadelphia', expectedCodes: [PHL] },
  { description: 'partial word', query: 'Phila', expectedCodes: [PHL] },
  { description: 'extra spaces around the text', query: '  Philadelphia  ', expectedCodes: [PHL] },
  {
    description: 'town whose station has a different name',
    query: 'Princeton',
    expectedCodes: ['PJC'],
  },
  {
    description: 'station name shared by several cities',
    query: 'Union Station',
    expectedCodes: ['CHI', 'DEN', 'KCY'],
  },
];

/** A town with no Amtrak station; picking it offers nearby stations instead. */
export const TOWN_WITHOUT_STATION = {
  query: 'Hershey',
  location: 'Hershey, PA',
  nearbyStation: STATIONS.middletownPA,
  otherNearbyCode: 'ELT',
} as const;

/** Text that matches no station. Leaving the field must show "Enter a valid station". */
export interface UnrecognizedStationCase {
  readonly description: string;
  readonly text: string;
  /** Set when the site currently gets this case wrong; the test then runs as test.fail(). */
  readonly knownIssue?: {
    readonly reason: string;
    /** Browser engines (Playwright `browserName`) where the defect reliably reproduces. */
    readonly browsers: readonly PlaywrightWorkerOptions['browserName'][];
  };
}

export const UNRECOGNIZED_STATION_TEXT: readonly UnrecognizedStationCase[] = [
  { description: 'random letters', text: 'zzqx' },
  {
    description: 'punctuation only',
    text: '!!!',
    knownIssue: {
      reason:
        'Known issue (Chrome): punctuation-only text shows no validation message on leaving the field.',
      browsers: ['chromium'],
    },
  },
  { description: 'an HTML tag', text: '<script>' },
  { description: 'very long text (120 characters)', text: 'x'.repeat(120) },
];
