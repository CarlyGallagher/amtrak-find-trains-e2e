import { test, expect } from '@fixtures/test';
import { buildTrip } from '@data/trips';

test.describe('Find Trains: coupon', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('coupon panel explains the format, accepts a code and closes with Done', async ({
    homePage,
  }) => {
    const { coupon } = homePage.findTrains;

    await coupon.open();
    await expect(coupon.instructions).toBeVisible();

    await coupon.enter('12345678901234');
    await expect(coupon.codeField).toHaveValue('12345678901234');

    await coupon.done();
    await expect(coupon.codeField).toBeHidden();
  });

  test('an unrecognized coupon code is rejected and blocks the search', async ({ homePage }) => {
    const widget = homePage.findTrains;
    await widget.fill(buildTrip());
    await expect(widget.findTrainsButton).toBeEnabled();

    await widget.coupon.open();
    await widget.coupon.enter('12345678901234');

    await expect(widget.coupon.errorMessage).toBeVisible();
    await expect(widget.findTrainsButton).toBeDisabled();
  });

  test('the error for an unrecognized coupon says the code is not valid', async ({ homePage }) => {
    test.fail(
      true,
      'Known issue: the site shows "Something is wrong with the system. Please try again ' +
        'later." although the coupon service replies that the code does not exist.',
    );
    const { coupon } = homePage.findTrains;
    await coupon.open();

    await coupon.enter('12345678901234');

    await expect(coupon.errorMessage).toContainText(/invalid|not valid|not found|does not exist/i);
  });
});
