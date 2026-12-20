import { test, expect } from '@fixtures/test';
import { STATIONS } from '@data/stations';
import { daysFromToday, toFieldValue } from '@utils/dates';

test.describe('Find Trains: smoke', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('widget loads with FIND TRAINS disabled until the form is complete', async ({
    homePage,
  }) => {
    const widget = homePage.findTrains;

    await expect(widget.tripType.current).toHaveAccessibleName('Trip Type:One-Way');
    await expect(widget.from.selectedStation).toBeHidden();
    await expect(widget.to.selectedStation).toBeHidden();
    await expect(widget.findTrainsButton).toBeDisabled();
  });

  test('completing a one-way search enables FIND TRAINS', async ({ homePage }) => {
    const widget = homePage.findTrains;
    const departDate = daysFromToday(14);

    await widget.fill({ from: STATIONS.newYork, to: STATIONS.washington, departDate });

    await expect(widget.from.selectedStation).toContainText(STATIONS.newYork.code);
    await expect(widget.to.selectedStation).toContainText(STATIONS.washington.code);
    await expect(widget.departDate.field).toHaveValue(toFieldValue(departDate));
    await expect(widget.validationErrors).toHaveCount(0);
    await expect(widget.findTrainsButton).toBeEnabled();
  });
});
