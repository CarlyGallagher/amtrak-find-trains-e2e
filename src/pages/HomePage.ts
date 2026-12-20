import type { Page } from '@playwright/test';
import { BasePage } from '@core/BasePage';
import { FindTrainsWidget } from '@components/FindTrainsWidget';

/** amtrak.com/home: landing page hosting the Find Trains booking widget. */
export class HomePage extends BasePage {
  protected readonly path = '/home';
  readonly findTrains: FindTrainsWidget;

  constructor(page: Page) {
    super(page);
    this.findTrains = new FindTrainsWidget(page);
  }

  async waitForReady(): Promise<void> {
    await this.findTrains.waitUntilVisible();
  }
}
