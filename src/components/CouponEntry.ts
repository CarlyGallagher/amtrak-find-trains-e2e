import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';

/** "Add Coupon" dropdown panel with a single coupon-code field. */
export class CouponEntry extends BaseComponent {
  readonly openButton: Locator;
  readonly codeField: Locator;
  readonly instructions: Locator;
  /** Message shown when the coupon service rejects the code. */
  readonly errorMessage: Locator;
  private readonly doneButton: Locator;

  constructor(page: Page, widget: Locator) {
    super(page, widget);
    this.openButton = widget
      .getByTestId('fare-finder-coupondropdown-button')
      .filter({ visible: true });
    this.codeField = page.getByTestId('fare-finder-rewards-coupon').filter({ visible: true });
    this.instructions = page
      .getByText('Select or enter your 14-digit coupon code.')
      .filter({ visible: true });
    // Current wording for a rejected code (a misleading "system" error; see README).
    this.errorMessage = page
      .getByText('Something is wrong with the system. Please try again later.')
      .filter({ visible: true });
    this.doneButton = page
      .getByRole('button', { name: 'Done', exact: true })
      .filter({ visible: true });
  }

  async open(): Promise<void> {
    await this.openButton.click();
    await this.codeField.waitFor();
  }

  async enter(code: string): Promise<void> {
    await this.codeField.fill(code);
  }

  async done(): Promise<void> {
    await this.doneButton.click();
    await this.codeField.waitFor({ state: 'hidden' });
  }
}
