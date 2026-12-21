import { test, expect } from '@fixtures/test';
import { daysFromToday, toApiDateTime } from '@utils/dates';
import { buildTrip, DEFAULT_DEPART_IN_DAYS } from '@data/trips';
import { STATIONS } from '@data/stations';

test.describe('Find Trains: multi-city (Add Trip)', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('Add Trip switches to Multi-City with a second leg and announces it', async ({
    homePage,
  }) => {
    const widget = homePage.findTrains;
    await expect(widget.multiCity.legs).toHaveCount(1);

    await widget.multiCity.addTrip();

    await expect(widget.tripType.current).toHaveAccessibleName('Trip Type:Multi-City');
    await expect(widget.multiCity.legs).toHaveCount(2);
    await expect(widget.multiCity.removeTripButton).toBeVisible();
    await expect(widget.announcements.filter({ hasText: 'Trip segment added' })).toHaveCount(1);
  });

  test('Remove Trip returns to One-Way with a single leg and announces it', async ({
    homePage,
  }) => {
    const widget = homePage.findTrains;
    await widget.multiCity.addTrip();

    await widget.multiCity.removeTrip();

    await expect(widget.tripType.current).toHaveAccessibleName('Trip Type:One-Way');
    await expect(widget.multiCity.legs).toHaveCount(1);
    await expect(widget.announcements.filter({ hasText: 'Trip segment removed' })).toHaveCount(1);
  });

  test('a filled second leg is sent as a multi-city search', async ({ homePage, searchApi }) => {
    await searchApi.stub(500);
    const widget = homePage.findTrains;
    const first = buildTrip();
    const second = {
      from: STATIONS.philadelphia,
      to: STATIONS.boston,
      departDate: daysFromToday(DEFAULT_DEPART_IN_DAYS + 6),
    };
    await widget.fill(first);
    await widget.multiCity.addTrip();
    await widget.multiCity.leg(1).fill(second);

    await widget.search();

    const { journeyRequest } = await searchApi.lastRequest();
    expect(journeyRequest.type).toBe('MC');
    expect(
      journeyRequest.journeyLegRequests.map((leg) => [
        leg.origin.code,
        leg.destination.code,
        leg.origin.schedule.departureDateTime,
      ]),
    ).toEqual([
      [first.from.code, first.to.code, toApiDateTime(first.departDate)],
      [second.from.code, second.to.code, toApiDateTime(second.departDate)],
    ]);
  });

  test(
    'edge: an added leg left empty is silently dropped from the search',
    { tag: '@edge' },
    async ({ homePage, searchApi }) => {
      // Current behaviour, flagged as a finding: the user is not warned about the empty leg.
      await searchApi.stub(500);
      const widget = homePage.findTrains;
      await widget.fill(buildTrip());
      await widget.multiCity.addTrip();
      await expect(widget.findTrainsButton).toBeEnabled();

      await widget.search();

      const { journeyRequest } = await searchApi.lastRequest();
      expect(journeyRequest.type).toBe('MC');
      expect(journeyRequest.journeyLegRequests).toHaveLength(1);
    },
  );

  test(
    'edge: up to 3 trips can be added (4 legs in total)',
    { tag: '@edge' },
    async ({ homePage }) => {
      const { multiCity } = homePage.findTrains;

      for (let i = 0; i < 3; i++) await multiCity.addTrip();

      await expect(multiCity.legs).toHaveCount(4);
      await expect(multiCity.addTripButton).toBeHidden();
    },
  );

  test(
    'edge: removing trips from the limit brings Add Trip back, down to One-Way',
    { tag: '@edge' },
    async ({ homePage }) => {
      const widget = homePage.findTrains;
      const { multiCity } = widget;
      for (let i = 0; i < 3; i++) await multiCity.addTrip();
      await expect(multiCity.addTripButton).toBeHidden();

      // Step down from 4 legs: Add Trip returns as soon as there is room again.
      for (const legsLeft of [3, 2]) {
        await multiCity.removeTrip();
        await expect(multiCity.legs).toHaveCount(legsLeft);
        await expect(multiCity.addTripButton).toBeVisible();
        await expect(multiCity.removeTripButton.first()).toBeVisible();
        await expect(widget.tripType.current).toHaveAccessibleName('Trip Type:Multi-City');
      }

      // Last removal: back to a single One-Way trip with nothing left to remove.
      await multiCity.removeTrip();
      await expect(multiCity.legs).toHaveCount(1);
      await expect(multiCity.removeTripButton).toHaveCount(0);
      await expect(widget.tripType.current).toHaveAccessibleName('Trip Type:One-Way');
    },
  );
});
