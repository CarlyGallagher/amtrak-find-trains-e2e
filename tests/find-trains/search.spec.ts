import { test, expect } from '@fixtures/test';
import { buildTrip, DEFAULT_DEPART_IN_DAYS } from '@data/trips';
import { daysFromToday, toFieldValue } from '@utils/dates';

test.describe('Find Trains: complete searches', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('round trip fills both dates and enables FIND TRAINS', async ({ homePage }) => {
    const widget = homePage.findTrains;
    const returnDate = daysFromToday(DEFAULT_DEPART_IN_DAYS + 3);
    const trip = buildTrip({ returnDate });

    await widget.fill(trip);

    await expect(widget.tripType.current).toHaveAccessibleName('Trip Type:Round-Trip');
    await expect(widget.departDate.field).toHaveValue(toFieldValue(trip.departDate));
    await expect(widget.returnDate.field).toHaveValue(toFieldValue(returnDate));
    await expect(widget.findTrainsButton).toBeEnabled();
  });

  test('extra travelers are reflected in the traveler summary', async ({ homePage }) => {
    const widget = homePage.findTrains;

    await widget.fill(buildTrip({ extraTravelers: { senior: 1, child: 1 } }));

    await expect(widget.travelers.summary).toHaveAccessibleName(/^3 Travelers/);
    await expect(widget.findTrainsButton).toBeEnabled();
  });

  test(
    'edge: FIND TRAINS stays disabled until From, To and date are all chosen',
    { tag: '@edge' },
    async ({ homePage }) => {
      const widget = homePage.findTrains;
      const trip = buildTrip();

      await widget.from.select(trip.from);
      await expect(widget.findTrainsButton).toBeDisabled();

      await widget.to.select(trip.to);
      await expect(widget.findTrainsButton).toBeDisabled();

      await widget.departDate.select(trip.departDate);
      await expect(widget.findTrainsButton).toBeEnabled();
    },
  );
});
