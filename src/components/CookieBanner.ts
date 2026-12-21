import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import { POPUP_ACTION_TIMEOUT, type DismissiblePopup } from '@core/DismissiblePopup';

/** OneTrust cookie-consent banner shown on first visit. */
export class CookieBanner extends BaseComponent implements DismissiblePopup {
  private readonly rejectAllButton = this.root.getByRole('button', { name: 'Reject All' });
  /** Semi-transparent page overlay that can linger while the banner fades out. */
  private readonly backdrop: Locator;
  /** Container the consent SDK injects once it has loaded. */
  private readonly sdkContainer: Locator;

  constructor(page: Page) {
    super(page, page.getByRole('dialog', { name: 'Privacy' }));
    this.backdrop = page.locator('.onetrust-pc-dark-filter');
    this.sdkContainer = page.locator('#onetrust-consent-sdk');
  }

  /**
   * Answers the consent banner up front, right after navigation. A banner that
   * appears mid-step can close open menus/calendars when dismissed, so pages
   * settle it before tests interact.
   */
  async dismissIfShown(): Promise<void> {
    const sdkLoaded = await this.sdkContainer
      .waitFor({ state: 'attached', timeout: 15_000 })
      .then(() => true)
      .catch(() => false);
    if (!sdkLoaded) return;
    const shown = await this.root
      .waitFor({ state: 'visible', timeout: POPUP_ACTION_TIMEOUT })
      .then(() => true)
      .catch(() => false);
    if (shown) await this.dismiss();
  }

  /** The banner, or its backdrop on its own (it can outlast the banner on mobile). */
  get trigger(): Locator {
    return this.root.or(this.backdrop.filter({ visible: true })).first();
  }

  /** Declines optional cookies (if still asked) and waits until nothing blocks the page. */
  async dismiss(): Promise<void> {
    if (await this.rejectAllButton.isVisible()) {
      await this.rejectAllButton.click({ timeout: POPUP_ACTION_TIMEOUT });
    }
    await this.root.waitFor({ state: 'hidden', timeout: POPUP_ACTION_TIMEOUT });
    await this.backdrop.waitFor({ state: 'hidden', timeout: POPUP_ACTION_TIMEOUT });
  }
}
