import type { Locator, Page } from '@playwright/test';
import { POPUP_ACTION_TIMEOUT, type DismissiblePopup } from '@core/DismissiblePopup';

/**
 * Promotional banner pinned to the bottom of the viewport (e.g. the Guest Rewards
 * card offer). On small phones it covers booking-widget controls.
 */
export class PromoBanner implements DismissiblePopup {
  readonly trigger: Locator;

  constructor(page: Page) {
    this.trigger = page
      .locator('[data-automation-id="btnBannerClose"]')
      .filter({ visible: true })
      .first();
  }

  async dismiss(): Promise<void> {
    await this.trigger.click({ timeout: POPUP_ACTION_TIMEOUT });
    await this.trigger.waitFor({ state: 'hidden', timeout: POPUP_ACTION_TIMEOUT });
  }
}
