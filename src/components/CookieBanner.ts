import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import { POPUP_ACTION_TIMEOUT, type DismissiblePopup } from '@core/DismissiblePopup';

/** OneTrust cookie-consent banner shown on first visit. */
export class CookieBanner extends BaseComponent implements DismissiblePopup {
  private readonly rejectAllButton = this.root.getByRole('button', { name: 'Reject All' });
  /** Semi-transparent page overlay that can linger while the banner fades out. */
  private readonly backdrop: Locator;

  constructor(page: Page) {
    super(page, page.getByRole('dialog', { name: 'Privacy' }));
    this.backdrop = page.locator('.onetrust-pc-dark-filter');
  }

  get trigger(): Locator {
    return this.root;
  }

  /** Declines optional cookies and waits until neither banner nor backdrop blocks the page. */
  async dismiss(): Promise<void> {
    await this.rejectAllButton.click({ timeout: POPUP_ACTION_TIMEOUT });
    await this.root.waitFor({ state: 'hidden', timeout: POPUP_ACTION_TIMEOUT });
    await this.backdrop.waitFor({ state: 'hidden', timeout: POPUP_ACTION_TIMEOUT });
  }
}
