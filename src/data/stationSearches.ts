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

/** Text that matches no station: the suggestion list must say so and select nothing. */
export const UNRECOGNIZED_STATION_TEXT: readonly { description: string; text: string }[] = [
  { description: 'random letters', text: 'zzqx' },
  { description: 'punctuation only', text: '!!!' },
  { description: 'very long text (120 characters)', text: 'x'.repeat(120) },
];
