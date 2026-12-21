import { test, expect } from '@fixtures/test';
import { env } from '@config/env';
import { buildTrip, DEFAULT_DEPART_IN_DAYS } from '@data/trips';
import { daysFromToday, toApiDateTime } from '@utils/dates';

/**
 * FIND TRAINS submission. The search service is stubbed (see SearchApi), so
 * these tests check what the widget sends, never touching Amtrak's servers.
 */
test.describe('Find Trains: search submission', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage, searchApi }) => {
    await searchApi.stub(500);
    await homePage.open();
  });

  test('one-way search sends the stations, date and one adult', async ({ homePage, searchApi }) => {
    const trip = buildTrip();
    await homePage.findTrains.fill(trip);

    await homePage.findTrains.search();

    const { journeyRequest } = await searchApi.lastRequest();
    expect(journeyRequest.type).toBe('OW');
    expect(journeyRequest.fare.pricingUnit).toBe('DOLLARS');
    expect(journeyRequest.journeyLegRequests).toHaveLength(1);
    const [leg] = journeyRequest.journeyLegRequests;
    expect(leg.origin.code).toBe(trip.from.code);
    expect(leg.destination.code).toBe(trip.to.code);
    expect(leg.origin.schedule.departureDateTime).toBe(toApiDateTime(trip.departDate));
    expect(leg.passengers.map((p) => p.initialType)).toEqual(['adult']);
  });

  test('round trip sends an outbound and a return leg', async ({ homePage, searchApi }) => {
    const returnDate = daysFromToday(DEFAULT_DEPART_IN_DAYS + 3);
    const trip = buildTrip({ returnDate });
    await homePage.findTrains.fill(trip);

    await homePage.findTrains.search();

    const { journeyRequest } = await searchApi.lastRequest();
    expect(journeyRequest.type).toBe('RT');
    const [outbound, inbound] = journeyRequest.journeyLegRequests;
    expect(outbound.origin.code).toBe(trip.from.code);
    expect(outbound.destination.code).toBe(trip.to.code);
    expect(inbound.origin.code).toBe(trip.to.code);
    expect(inbound.destination.code).toBe(trip.from.code);
    expect(inbound.origin.schedule.departureDateTime).toBe(toApiDateTime(returnDate));
  });

  test('every traveler type is sent as a passenger', async ({ homePage, searchApi }) => {
    await homePage.findTrains.fill(
      buildTrip({ extraTravelers: { senior: 1, youth: 1, child: 1, infant: 1 } }),
    );

    await homePage.findTrains.search();

    const { journeyRequest } = await searchApi.lastRequest();
    // The service calls seniors "seniors" (plural); the other types are singular.
    expect(journeyRequest.journeyLegRequests[0].passengers.map((p) => p.initialType)).toEqual([
      'adult',
      'seniors',
      'youth',
      'child',
      'infant',
    ]);
  });

  test('Use Points searches for fares in points', async ({ homePage, searchApi }) => {
    const widget = homePage.findTrains;
    await widget.fill(buildTrip());
    await widget.usePoints.turnOn();

    await widget.search();

    const { journeyRequest } = await searchApi.lastRequest();
    expect(journeyRequest.fare.pricingUnit).toBe('POINTS');
  });

  test('a failed search shows an error and keeps the form filled in', async ({
    homePage,
    page,
  }) => {
    const widget = homePage.findTrains;
    const trip = buildTrip();
    await widget.fill(trip);

    await widget.search(); // the stub answers 500 (server error)

    await expect(widget.searchFailedMessage).toBeVisible();
    await expect(page).toHaveURL(/\/home/);
    await expect(widget.from.selectedStation).toContainText(trip.from.code);
    await expect(widget.findTrainsButton).toBeEnabled();
  });

  test(
    'edge: double-clicking FIND TRAINS sends only one search',
    { tag: '@edge' },
    async ({ homePage, searchApi }) => {
      await searchApi.stub(500, { delayMs: 2_000 });
      const widget = homePage.findTrains;
      await widget.fill(buildTrip());

      await widget.findTrainsButton.dblclick();

      await expect(widget.searchFailedMessage).toBeVisible({ timeout: 15_000 });
      expect(searchApi.requestCount).toBe(1);
    },
  );

  test(
    'edge: FIND TRAINS is disabled while a slow search is running',
    { tag: '@edge' },
    async ({ homePage, searchApi }) => {
      await searchApi.stub(500, { delayMs: 5_000 });
      const widget = homePage.findTrains;
      await widget.fill(buildTrip());

      await widget.search();

      await expect(widget.findTrainsButton).toBeDisabled();
      await expect(widget.searchFailedMessage).toBeVisible({ timeout: 15_000 });
      await expect(widget.findTrainsButton).toBeEnabled();
    },
  );
});

/**
 * Real end-to-end submission. Needs an environment where automated traffic is
 * allowed (production bot protection rejects it), so it is opt-in.
 */
test.describe('Find Trains: live search submission', { tag: '@regression' }, () => {
  test.skip(
    !env.submitSearch,
    'Production bot protection blocks automated searches. Set SUBMIT_SEARCH=true on an allowlisted environment.',
  );

  test('submitting a valid one-way search leaves the home page', async ({ homePage, page }) => {
    await homePage.open();
    await homePage.findTrains.fill(buildTrip());

    await homePage.findTrains.search();

    await expect(page).not.toHaveURL(/\/home/, { timeout: 30_000 });
  });
});
