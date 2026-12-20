import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import type { TripSearch } from '@data/trips';
import { DatePicker } from './DatePicker';
import { StationInput } from './StationInput';
import { TravelerSelector, type TravelerType } from './TravelerSelector';
import { TripTypeSelector } from './TripTypeSelector';

/**
 * The "Find Trains" booking widget. Composes smaller components and exposes
 * user-level actions (fill a trip, search) for tests.
 */
export class FindTrainsWidget extends BaseComponent {
  readonly tripType: TripTypeSelector;
  readonly from: StationInput;
  readonly to: StationInput;
  readonly departDate: DatePicker;
  readonly returnDate: DatePicker;
  readonly travelers: TravelerSelector;
  readonly findTrainsButton: Locator;
  /** Inline validation messages, e.g. "Enter a valid station". */
  readonly validationErrors: Locator;

  constructor(page: Page) {
    super(page, page.getByTestId('fare-finder-cmp'));
    const root = this.root;

    this.tripType = new TripTypeSelector(page, root);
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
      root.getByTestId('fare-finder-depart-date-oneway').filter({ visible: true }),
    );
    this.returnDate = new DatePicker(
      page,
      root.getByRole('button', { name: 'Return Date' }).filter({ visible: true }),
      root.getByTestId('fare-finder-return-date-roundtrip').filter({ visible: true }),
    );
    this.travelers = new TravelerSelector(page, root);
    this.findTrainsButton = root
      .getByTestId('fare-finder-findtrains-button')
      .filter({ visible: true });
    this.validationErrors = root.getByRole('alert').filter({ visible: true });
  }

  /** Fills every field needed for the given trip without submitting. */
  async fill(trip: TripSearch): Promise<void> {
    await this.tripType.select(trip.returnDate ? 'Round-Trip' : 'One-Way');
    await this.from.select(trip.from);
    await this.to.select(trip.to);
    await this.departDate.select(trip.departDate);
    if (trip.returnDate) await this.returnDate.select(trip.returnDate);
    if (trip.extraTravelers) await this.addTravelers(trip.extraTravelers);
  }

  /** Clicks FIND TRAINS. */
  async search(): Promise<void> {
    await this.findTrainsButton.click();
  }

  private async addTravelers(extra: Partial<Record<TravelerType, number>>): Promise<void> {
    await this.travelers.open();
    for (const [type, count] of Object.entries(extra) as [TravelerType, number][]) {
      await this.travelers.add(type, count);
    }
    await this.travelers.done();
  }
}
