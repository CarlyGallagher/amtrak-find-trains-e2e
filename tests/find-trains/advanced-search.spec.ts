import { test, expect } from '@fixtures/test';
import { buildTrip } from '@data/trips';

test.describe('Find Trains: Advanced Search', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('opens with all four time slots and none selected', async ({ homePage }) => {
    const { advancedSearch } = homePage.findTrains;

    await advancedSearch.open();

    for (const slot of ['12a-6a', '6a-12p', '12p-6p', '6p-12a'] as const) {
      await expect(advancedSearch.timeSlot(slot)).toBeVisible();
    }
    await expect(advancedSearch.allDayButton).toBeVisible();
    await expect(advancedSearch.selectedTimeSlots).toHaveCount(0);
  });

  test('several time slots can be selected, and clicking one again deselects it', async ({
    homePage,
  }) => {
    const { advancedSearch } = homePage.findTrains;
    await advancedSearch.open();

    await advancedSearch.toggleTimeSlot('6a-12p');
    await advancedSearch.toggleTimeSlot('12p-6p');
    await expect(advancedSearch.selectedTimeSlots).toHaveText(['6a-12p', '12p-6p']);

    await advancedSearch.toggleTimeSlot('6a-12p');
    await expect(advancedSearch.selectedTimeSlots).toHaveText(['12p-6p']);
  });

  test('All Day selects every time slot', async ({ homePage }) => {
    const { advancedSearch } = homePage.findTrains;
    await advancedSearch.open();

    await advancedSearch.selectAllDay();

    await expect(advancedSearch.selectedTimeSlots).toHaveCount(4);
  });

  test('Done closes the panel and keeps the chosen time slot', async ({ homePage }) => {
    const { advancedSearch } = homePage.findTrains;
    await advancedSearch.open();
    await advancedSearch.toggleTimeSlot('6p-12a');

    await advancedSearch.done();
    await expect(advancedSearch.root).toBeHidden();

    await advancedSearch.open();
    await expect(advancedSearch.selectedTimeSlots).toHaveText(['6p-12a']);
  });

  test('Close (X) closes the panel without losing the chosen time slot', async ({ homePage }) => {
    const { advancedSearch } = homePage.findTrains;
    await advancedSearch.open();
    await advancedSearch.toggleTimeSlot('12a-6a');

    await advancedSearch.close();
    await expect(advancedSearch.root).toBeHidden();

    await advancedSearch.open();
    await expect(advancedSearch.selectedTimeSlots).toHaveText(['12a-6a']);
  });

  test('Use Points in the panel stays in sync with the widget switch', async ({ homePage }) => {
    const widget = homePage.findTrains;
    await widget.advancedSearch.open();
    await expect(widget.advancedSearch.usePoints.switch).not.toBeChecked();

    await widget.advancedSearch.usePoints.turnOn();
    await widget.advancedSearch.done();

    await expect(widget.usePoints.switch).toBeChecked();
    await expect(widget.coupon.openButton).toBeHidden();
  });

  test('a completed search keeps its details after using Advanced Search', async ({ homePage }) => {
    const widget = homePage.findTrains;
    await widget.fill(buildTrip());

    await widget.advancedSearch.open();
    await widget.advancedSearch.toggleTimeSlot('6a-12p');
    await widget.advancedSearch.done();

    await expect(widget.from.selectedStation).toBeVisible();
    await expect(widget.to.selectedStation).toBeVisible();
    await expect(widget.findTrainsButton).toBeEnabled();
  });
});
