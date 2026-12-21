import { test, expect } from '@fixtures/test';
import { GROUPS_OVER_ONLINE_LIMIT, ONE_ADULT_WITH_MINORS } from '@data/travelers';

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

  for (const { description, add, total } of GROUPS_OVER_ONLINE_LIMIT) {
    test(
      `edge: ${description} reaches the limit and blocks online booking`,
      { tag: '@edge' },
      async ({ homePage }) => {
        const { travelers } = homePage.findTrains;
        await travelers.open();

        await travelers.addGroup(add);

        await expect(travelers.summary).toHaveAccessibleName(new RegExp(`^${total} Travelers`));
        for (const type of ['adult', 'senior', 'youth', 'child', 'infant'] as const) {
          await expect(travelers.addButton(type), `${type} add button`).toBeDisabled();
        }
        await expect(travelers.doneButton).toBeDisabled();
      },
    );
  }

  test(
    'edge: a group over the limit is told to call, even with minors in it',
    { tag: '@edge' },
    async ({ homePage }) => {
      test.fail(
        true,
        'Known issue: with a youth, child or infant in a group of 9, the panel shows only the ' +
          '"must travel with at least one adult" reminder, not the "Call 1-800-USA-RAIL" message, ' +
          'so nothing explains why Done is disabled.',
      );
      const { travelers } = homePage.findTrains;
      await travelers.open();

      await travelers.addGroup({ adult: 7, child: 1 });

      await expect(travelers.warnings).toContainText(['Call 1-800-USA-RAIL']);
    },
  );

  // Both under-18 passenger types: youth (13-17) and child (2-12).
  for (const minor of ['youth', 'child'] as const) {
    test(
      `edge: a ${minor} cannot travel without an adult`,
      { tag: '@edge' },
      async ({ homePage }) => {
        const { travelers } = homePage.findTrains;
        await travelers.open();
        await travelers.add(minor);

        await travelers.removeButton('adult').click();

        await expect(travelers.warnings.first()).toContainText(
          'Add at least one adult 18 years old or older.',
        );
        await expect(travelers.doneButton).toBeDisabled();
      },
    );
  }

  // Infants are not counted toward the online limit, so one adult can bring 8.
  for (const { description, add, total } of ONE_ADULT_WITH_MINORS) {
    test(`edge: ${description} can book online`, { tag: '@edge' }, async ({ homePage }) => {
      const { travelers } = homePage.findTrains;
      await travelers.open();

      await travelers.addGroup(add);
      await travelers.done();

      await expect(travelers.summary).toHaveAccessibleName(new RegExp(`^${total} Travelers`));
    });
  }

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
