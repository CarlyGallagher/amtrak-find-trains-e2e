import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import type { TripLegSearch } from '@data/trips';
import { DatePicker } from './DatePicker';
import { StationInput } from './StationInput';

/**
 * One trip row: From, To and Depart Date. The widget's main row is a leg, and
 * Multi-City adds more (each rendered in its own block).
 */
export class TripLeg extends BaseComponent {
  readonly from: StationInput;
  readonly to: StationInput;
  readonly departDate: DatePicker;

  constructor(page: Page, root: Locator) {
    super(page, root);
    this.from = new StationInput(
      page,
      root.getByTestId('fare-finder-from-station-field-page'),
      root,
      'From',
    );
    this.to = new StationInput(
      page,
      root.getByTestId('fare-finder-to-station-field-page'),
      root,
      'To',
    );
    this.departDate = new DatePicker(
      page,
      root
        .locator('label')
        .filter({ hasText: /^\s*Depart Date\s*$/ })
        .filter({ visible: true }),
      root.getByRole('textbox', { name: 'Depart Date' }).filter({ visible: true }),
    );
  }

  /** Chooses both stations and the departure date for this leg. */
  async fill(leg: TripLegSearch): Promise<void> {
    await this.from.select(leg.from);
    await this.to.select(leg.to);
    await this.departDate.select(leg.departDate);
  }
}
