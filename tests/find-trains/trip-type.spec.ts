import { test, expect } from '@fixtures/test';
import { buildTrip, DEFAULT_DEPART_IN_DAYS } from '@data/trips';
import { daysFromToday, toFieldValue } from '@utils/dates';

test.describe('Find Trains: trip type', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test(
    'edge: switching Round-Trip to One-Way drops the return date and searches one-way',
    { tag: '@edge' },
    async ({ homePage, searchApi }) => {
      await searchApi.stub(500);
      const widget = homePage.findTrains;
      const trip = buildTrip({ returnDate: daysFromToday(DEFAULT_DEPART_IN_DAYS + 3) });
      await widget.fill(trip);

      await widget.tripType.select('One-Way');

      await expect(widget.returnDate.field).toBeHidden();
      await expect(widget.departDate.field).toHaveValue(toFieldValue(trip.departDate));
      await widget.search();
      const { journeyRequest } = await searchApi.lastRequest();
      expect(journeyRequest.type).toBe('OW');
      expect(journeyRequest.journeyLegRequests).toHaveLength(1);
    },
  );

  test(
    'edge: switching back to Round-Trip asks for a new return date',
    { tag: '@edge' },
    async ({ homePage }) => {
      const widget = homePage.findTrains;
      await widget.fill(buildTrip({ returnDate: daysFromToday(DEFAULT_DEPART_IN_DAYS + 3) }));
      await widget.tripType.select('One-Way');

      await widget.tripType.select('Round-Trip');

      await expect(widget.returnDate.field).toHaveValue('');
      await expect(widget.findTrainsButton).toBeDisabled();
    },
  );

  test('Group Travel opens the Group Travel Request page', async ({
    homePage,
    groupTravelPage,
  }) => {
    await homePage.findTrains.tripType.select('Group Travel');

    await groupTravelPage.waitForReady();
    await expect(groupTravelPage.heading).toBeVisible();
  });
});
