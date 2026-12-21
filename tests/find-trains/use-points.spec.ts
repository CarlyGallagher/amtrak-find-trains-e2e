import { test, expect } from '@fixtures/test';

test.describe('Find Trains: Use Points', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('Use Points is off by default', async ({ homePage }) => {
    await expect(homePage.findTrains.usePoints.switch).not.toBeChecked();
  });

  test('turning on Use Points hides Add Coupon (points and coupons do not combine)', async ({
    homePage,
  }) => {
    const { usePoints, coupon } = homePage.findTrains;

    await usePoints.turnOn();

    await expect(usePoints.switch).toBeChecked();
    await expect(coupon.openButton).toBeHidden();
  });

  test('turning Use Points back off restores Add Coupon', async ({ homePage }) => {
    const { usePoints, coupon } = homePage.findTrains;
    await usePoints.turnOn();

    await usePoints.turnOff();

    await expect(usePoints.switch).not.toBeChecked();
    await expect(coupon.openButton).toBeVisible();
  });
});
