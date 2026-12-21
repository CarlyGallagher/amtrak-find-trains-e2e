import { test, expect } from '@fixtures/test';
import { STATIONS } from '@data/stations';
import { UNRECOGNIZED_STATION_TEXT } from '@data/stationSearches';
import { buildTrip } from '@data/trips';
import { toFieldValue } from '@utils/dates';

test.describe('Find Trains: station selection', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('typing an exact station code selects that station', async ({ homePage }) => {
    const { from } = homePage.findTrains;

    await from.typeSearch(STATIONS.newYork.code);

    await expect(from.selectedStation).toContainText(STATIONS.newYork.code);
  });

  test('swap exchanges From and To and keeps the date', async ({ homePage }) => {
    const widget = homePage.findTrains;
    const trip = buildTrip();
    await widget.fill(trip);

    await widget.swapStations();

    await expect(widget.from.selectedStation).toContainText(trip.to.code);
    await expect(widget.to.selectedStation).toContainText(trip.from.code);
    await expect(widget.departDate.field).toHaveValue(toFieldValue(trip.departDate));
  });

  for (const { description, text, knownIssue } of UNRECOGNIZED_STATION_TEXT) {
    test(
      `edge: ${description} is rejected with "Enter a valid station"`,
      { tag: '@edge' },
      async ({ homePage, browserName }) => {
        test.fail(Boolean(knownIssue?.browsers.includes(browserName)), knownIssue?.reason);
        const widget = homePage.findTrains;

        await widget.from.typeSearch(text);
        await widget.from.leave();

        await expect(widget.validationErrors).toContainText('Enter a valid station');
        await expect(widget.from.selectedStation).toBeHidden();
        await expect(widget.findTrainsButton).toBeDisabled();
      },
    );
  }

  test(
    'edge: choosing the same station for From and To blocks the search',
    { tag: '@edge' },
    async ({ homePage }) => {
      const widget = homePage.findTrains;
      const trip = buildTrip({ to: STATIONS.newYork });

      await widget.fill(trip);

      await expect(widget.from.selectedStation).toContainText(trip.from.code);
      await expect(widget.to.selectedStation).toContainText(trip.to.code);
      await expect(widget.findTrainsButton).toBeDisabled();
    },
  );

  test(
    'edge: choosing the same station for From and To explains why the search is blocked',
    { tag: '@edge' },
    async ({ homePage }) => {
      test.fail(
        true,
        'Known issue: FIND TRAINS is disabled, but no message tells the user that From and ' +
          'To must be different stations.',
      );
      const widget = homePage.findTrains;

      await widget.fill(buildTrip({ to: STATIONS.newYork }));

      await expect(widget.validationErrors).toContainText(/same|different/i);
    },
  );
});
