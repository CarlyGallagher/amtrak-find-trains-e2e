import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';

/** 'Group Travel' leaves the widget for the Group Travel Request page. */
export type TripType = 'One-Way' | 'Round-Trip' | 'Multi-City' | 'Group Travel';

/** Trip-type dropdown ("One-Way", "Round-Trip", ...). */
export class TripTypeSelector extends BaseComponent {
  /** Toggle button labelled e.g. "Trip Type:One-Way". */
  readonly current: Locator;

  constructor(page: Page, scope: Locator) {
    super(page, scope);
    this.current = scope.getByRole('button', { name: /^Trip Type:/ });
  }

  /** Chooses a trip type; does nothing if it is already selected (as a user would). */
  async select(type: TripType): Promise<void> {
    if ((await this.current.innerText()).includes(type)) return;
    await this.current.click();
    // The menu renders each option twice (desktop and mobile layouts); click the visible one.
    await this.root
      .getByRole('button', { name: type, exact: true })
      .filter({ visible: true })
      .first()
      .click();
  }
}
