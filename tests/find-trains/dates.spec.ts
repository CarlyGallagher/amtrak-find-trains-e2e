import { test, expect } from '@fixtures/test';
import { STATIONS } from '@data/stations';
import { buildTrip, DEFAULT_DEPART_IN_DAYS } from '@data/trips';
import { daysFromToday, toFieldValue, toMonthHeading } from '@utils/dates';

test.describe('Find Trains: date selection', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('past dates are disabled and today is selectable', async ({ homePage }) => {
    const today = daysFromToday(0);
    test.skip(today.getDate() === 1, 'Yesterday is in the previous (hidden) month on the 1st.');
    const { departDate } = homePage.findTrains;

    await departDate.open();

    await expect(departDate.day(daysFromToday(-1))).toHaveAttribute('aria-disabled', 'true');
    await expect(departDate.day(today)).toHaveAttribute('aria-disabled', 'false');
  });

  test('calendar starts at the current month', async ({ homePage }) => {
    const { departDate } = homePage.findTrains;

    await departDate.open();

    await expect(departDate.monthHeadings.first()).toHaveText(toMonthHeading(daysFromToday(0)));
  });

  test('round-trip calendar keeps Done disabled until a return date is picked', async ({
    homePage,
  }) => {
    const widget = homePage.findTrains;
    await widget.tripType.select('Round-Trip');
    await widget.from.select(STATIONS.newYork);
    await widget.to.select(STATIONS.washington);
    await widget.departDate.open();

    await widget.departDate.pickDay(daysFromToday(DEFAULT_DEPART_IN_DAYS));
    await expect(widget.departDate.doneButton).toBeDisabled();

    await widget.departDate.pickDay(daysFromToday(DEFAULT_DEPART_IN_DAYS + 3));
    await expect(widget.departDate.doneButton).toBeEnabled();
  });

  test('edge: the last bookable date can be selected', { tag: '@edge' }, async ({ homePage }) => {
    const { departDate } = homePage.findTrains;
    await departDate.open();
    await departDate.goToLastMonth();

    const lastDate = await departDate.lastAvailableDate();
    await departDate.pickDay(lastDate);
    await departDate.close();

    await expect(departDate.field).toHaveValue(toFieldValue(lastDate));
    // Amtrak sells about 11 months ahead; a wildly different window is a regression.
    const daysAhead = (lastDate.getTime() - daysFromToday(0).getTime()) / 86_400_000;
    expect(daysAhead).toBeGreaterThan(300);
    expect(daysAhead).toBeLessThan(400);
  });

  test(
    'edge: the day after the booking window is shown but disabled',
    { tag: '@edge' },
    async ({ homePage }) => {
      const { departDate } = homePage.findTrains;
      await departDate.open();
      await departDate.goToLastMonth();
      const lastDate = await departDate.lastAvailableDate();
      const dayAfter = new Date(lastDate);
      dayAfter.setDate(dayAfter.getDate() + 1);
      test.skip(
        dayAfter.getMonth() !== lastDate.getMonth(),
        'The window ends on a month end today, so the next day is not drawn; ' +
          '"no month after the booking window" covers this case.',
      );

      await expect(departDate.day(dayAfter)).toHaveAttribute('aria-disabled', 'true');
    },
  );

  test(
    'edge: no month after the booking window can be shown',
    { tag: '@edge' },
    async ({ homePage }) => {
      const { departDate } = homePage.findTrains;
      await departDate.open();

      await departDate.goToLastMonth();

      const lastDate = await departDate.lastAvailableDate();
      await expect(departDate.monthHeadings.last()).toHaveText(toMonthHeading(lastDate));
      expect(await departDate.canGoToNextMonth()).toBe(false);
    },
  );

  test('choosing a new date replaces the previous one', async ({ homePage }) => {
    const { departDate } = homePage.findTrains;
    const first = daysFromToday(DEFAULT_DEPART_IN_DAYS);
    const second = daysFromToday(DEFAULT_DEPART_IN_DAYS + 7);
    await departDate.select(first);

    await departDate.select(second);

    await expect(departDate.field).toHaveValue(toFieldValue(second));
  });

  test('edge: a round trip can span a month boundary', { tag: '@edge' }, async ({ homePage }) => {
    const widget = homePage.findTrains;
    const today = daysFromToday(0);
    const lastDayOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 2, 0, 12);
    const twoDaysLater = new Date(lastDayOfNextMonth);
    twoDaysLater.setDate(twoDaysLater.getDate() + 2);

    await widget.fill(buildTrip({ departDate: lastDayOfNextMonth, returnDate: twoDaysLater }));

    await expect(widget.departDate.field).toHaveValue(toFieldValue(lastDayOfNextMonth));
    await expect(widget.returnDate.field).toHaveValue(toFieldValue(twoDaysLater));
    await expect(widget.findTrainsButton).toBeEnabled();
  });
});
