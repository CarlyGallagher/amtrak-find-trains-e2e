import { test, expect } from '@fixtures/test';

test.describe('Find Trains: travelers', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('defaults to a single traveler', async ({ homePage }) => {
    await expect(homePage.findTrains.travelers.summary).toHaveAccessibleName(/^1 Traveler\b/);
  });

  test('adding a child updates the traveler total', async ({ homePage }) => {
    const { travelers } = homePage.findTrains;

    await travelers.open();
    await travelers.add('child');
    await travelers.done();

    await expect(travelers.summary).toHaveAccessibleName(/^2 Travelers/);
  });

  test('passenger types at zero cannot be decreased', async ({ homePage }) => {
    const { travelers } = homePage.findTrains;

    await travelers.open();

    for (const type of ['senior', 'youth', 'child', 'infant'] as const) {
      await expect(travelers.removeButton(type), `${type} remove button`).toBeDisabled();
    }
  });

  test('reset returns travelers to the default', async ({ homePage }) => {
    const { travelers } = homePage.findTrains;
    await travelers.open();
    await travelers.add('adult', 2);

    await travelers.reset();
    await travelers.done();

    await expect(travelers.summary).toHaveAccessibleName(/^1 Traveler\b/);
  });

  test(
    'edge: removing the only adult shows the adult rule and blocks Done',
    { tag: '@edge' },
    async ({ homePage }) => {
      const { travelers } = homePage.findTrains;
      await travelers.open();

      await travelers.removeButton('adult').click();

      await expect(travelers.warnings.first()).toContainText(
        'Add at least one adult 18 years old or older.',
      );
      await expect(travelers.doneButton).toBeDisabled();
    },
  );

  test('edge: 9 travelers is the online maximum', { tag: '@edge' }, async ({ homePage }) => {
    const { travelers } = homePage.findTrains;
    await travelers.open();

    await travelers.add('adult', 8);

    await expect(travelers.summary).toHaveAccessibleName(/^9 Travelers/);
    for (const type of ['adult', 'senior', 'youth', 'child', 'infant'] as const) {
      await expect(travelers.addButton(type), `${type} add button`).toBeDisabled();
    }
    await expect(travelers.warnings.first()).toContainText('Call 1-800-USA-RAIL');
  });

  test('edge: a child cannot travel without an adult', { tag: '@edge' }, async ({ homePage }) => {
    const { travelers } = homePage.findTrains;
    await travelers.open();
    await travelers.add('child');

    await travelers.removeButton('adult').click();

    await expect(travelers.warnings.first()).toContainText(
      'Add at least one adult 18 years old or older.',
    );
    await expect(travelers.doneButton).toBeDisabled();
  });

  test(
    'edge: two infants with one adult shows the accompanying-adult rule',
    { tag: '@edge' },
    async ({ homePage }) => {
      const { travelers } = homePage.findTrains;
      await travelers.open();

      await travelers.add('infant', 2);

      await expect(travelers.warnings.first()).toContainText('must travel with at least one adult');
    },
  );

  test('a senior can accompany a child instead of an adult', async ({ homePage }) => {
    const { travelers } = homePage.findTrains;
    await travelers.open();
    await travelers.add('senior');
    await travelers.removeButton('adult').click();

    await travelers.add('child');

    await expect(travelers.warnings).toHaveCount(0);
    await expect(travelers.doneButton).toBeEnabled();
  });
});
