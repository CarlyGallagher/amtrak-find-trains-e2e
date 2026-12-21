import { expect, type Page } from '@playwright/test';

/** One passenger in a search request, e.g. { initialType: 'adult' }. */
export interface PassengerRequest {
  readonly id: string;
  readonly type: string;
  readonly initialType: string;
}

/** One journey leg in a search request (a round trip has two, multi-city up to four). */
export interface JourneyLegRequest {
  readonly origin: {
    readonly code: string;
    readonly schedule: { readonly departureDateTime: string };
  };
  readonly destination: { readonly code: string };
  readonly passengers: readonly PassengerRequest[];
}

/** The parts of the FIND TRAINS search request that tests check. */
export interface JourneySearchRequest {
  readonly journeyRequest: {
    readonly fare: { readonly pricingUnit: 'DOLLARS' | 'POINTS' };
    /** 'OW' one-way, 'RT' round trip, 'MC' multi-city. */
    readonly type: string;
    readonly journeyLegRequests: readonly JourneyLegRequest[];
  };
}

const SEARCH_URL = '**/dotcom/journey-solution-option';

/**
 * Stand-in ("stub") for the train-search service that FIND TRAINS calls.
 *
 * On amtrak.com, bot protection rejects searches from automated browsers
 * (HTTP 403). Instead of trying to get past it, tests answer the request inside
 * the browser: it never reaches Amtrak, and the test can check exactly what the
 * widget asked for. This tests the widget's whole job: turning what the user
 * entered into the right search.
 */
export class SearchApi {
  private readonly requests: JourneySearchRequest[] = [];

  constructor(private readonly page: Page) {}

  /**
   * Answers every search locally with this HTTP status (and records the request).
   * `delayMs` simulates a slow service, to test what the user sees while waiting.
   */
  async stub(status: number, { delayMs = 0 }: { delayMs?: number } = {}): Promise<void> {
    await this.page.route(SEARCH_URL, async (route) => {
      this.requests.push(route.request().postDataJSON() as JourneySearchRequest);
      if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
      await route.fulfill({ status, contentType: 'application/json', body: '{}' });
    });
  }

  /** How many searches FIND TRAINS has sent so far. */
  get requestCount(): number {
    return this.requests.length;
  }

  /** The most recent search request; waits until FIND TRAINS has sent one. */
  async lastRequest(): Promise<JourneySearchRequest> {
    await expect
      .poll(() => this.requests.length, { message: 'FIND TRAINS sent no search request' })
      .toBeGreaterThan(0);
    return this.requests[this.requests.length - 1];
  }
}
