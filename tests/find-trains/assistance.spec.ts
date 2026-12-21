import { test, expect } from '@fixtures/test';

test.describe('Find Trains: passenger assistance', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('assistance checkbox starts unticked and can be ticked and unticked', async ({
    homePage,
  }) => {
    const { assistanceCheckbox } = homePage.findTrains;
    await expect(assistanceCheckbox).not.toBeChecked();

    await assistanceCheckbox.check();
    await expect(assistanceCheckbox).toBeChecked();

    await assistanceCheckbox.uncheck();
    await expect(assistanceCheckbox).not.toBeChecked();
  });
});
