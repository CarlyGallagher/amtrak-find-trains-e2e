import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';

export type TripType = 'One-Way' | 'Round-Trip';

/** Trip-type dropdown ("One-Way", "Round-Trip", ...). */
export class TripTypeSelector extends BaseComponent {
  /** Toggle button labelled e.g. "Trip Type:One-Way". */
  readonly current: Locator;

  constructor(page: Page, scope: Locator) {
    super(page, scope);
    this.current = scope.getByRole('button', { name: /^Trip Type:/ });
  }

  async select(type: TripType): Promise<void> {
    await this.current.click();
    await this.root.getByRole('button', { name: type, exact: true }).click();
  }
}
