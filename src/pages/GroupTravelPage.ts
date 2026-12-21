import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@core/BasePage';

/** amtrak.com/tickets/grouptravel: request form for groups (reached via Trip Type > Group Travel). */
export class GroupTravelPage extends BasePage {
  protected readonly path = '/tickets/grouptravel';
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByText('Group Travel Request').first();
  }

  async waitForReady(): Promise<void> {
    await this.waitForUrl();
    await this.heading.waitFor();
  }
}
