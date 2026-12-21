import { expect, type Locator, type Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import type { TravelerCounts, TravelerType } from '@data/travelers';
import type { TripSearch } from '@data/trips';
import { AdvancedSearch } from './AdvancedSearch';
import { CouponEntry } from './CouponEntry';
import { DatePicker } from './DatePicker';
import { MultiCityTrips } from './MultiCityTrips';
import type { StationInput } from './StationInput';
import { TravelerSelector } from './TravelerSelector';
import { TripLeg } from './TripLeg';
import { TripTypeSelector } from './TripTypeSelector';
import { UsePointsToggle } from './UsePointsToggle';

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
  readonly usePoints: UsePointsToggle;
  readonly coupon: CouponEntry;
  readonly multiCity: MultiCityTrips;
  readonly advancedSearch: AdvancedSearch;
  /** "Passenger with Disability or Assistance Needed?" checkbox. */
  readonly assistanceCheckbox: Locator;
  /** Screen-reader announcements (aria-live regions), e.g. "Trip segment added". */
  readonly announcements: Locator;
  readonly findTrainsButton: Locator;
  /** Inline validation messages, e.g. "Enter a valid station". */
  readonly validationErrors: Locator;
  /** Shown when the search service fails after FIND TRAINS is clicked. */
  readonly searchFailedMessage: Locator;
  /** ⇄ button between From and To. */
  private readonly swapStationsButton: Locator;
  /** Both selected-station displays (From and To). */
  private readonly stationDisplays: Locator;

  constructor(page: Page) {
    super(page, page.getByTestId('fare-finder-cmp'));
    const root = this.root;

    this.tripType = new TripTypeSelector(page, root);
    const mainLeg = new TripLeg(page, root);
    this.from = mainLeg.from;
    this.to = mainLeg.to;
    this.departDate = mainLeg.departDate;
    this.returnDate = new DatePicker(
      page,
      root.getByRole('button', { name: 'Return Date' }).filter({ visible: true }),
      root.getByRole('textbox', { name: 'Return Date' }).filter({ visible: true }),
    );
    this.travelers = new TravelerSelector(page, root);
    this.usePoints = new UsePointsToggle(page, root);
    this.coupon = new CouponEntry(page, root);
    this.multiCity = new MultiCityTrips(page, root);
    this.advancedSearch = new AdvancedSearch(page, root);
    this.assistanceCheckbox = root.getByTestId('assistance-checkbox').filter({ visible: true });
    this.announcements = page.locator('[aria-live]');
    this.findTrainsButton = root
      .getByTestId('fare-finder-findtrains-button')
      .filter({ visible: true });
    this.validationErrors = root.getByRole('alert').filter({ visible: true });
    this.searchFailedMessage = page
      .getByRole('alert')
      .filter({ hasText: "We've experienced an unknown error" })
      .filter({ visible: true });
    this.stationDisplays = root.getByTestId('refine-search-from&to');
    this.swapStationsButton = root.getByRole('button', {
      name: 'Switch departure and arrival stations.',
    });
  }

  /** Fills every field needed for the given trip without submitting. */
  async fill(trip: TripSearch): Promise<void> {
    await this.tripType.select(trip.returnDate ? 'Round-Trip' : 'One-Way');
    await this.from.select(trip.from);
    await this.to.select(trip.to);
    if (trip.returnDate) {
      await this.selectDateRange(trip.departDate, trip.returnDate);
    } else {
      await this.departDate.select(trip.departDate);
    }
    if (trip.extraTravelers) await this.addTravelers(trip.extraTravelers);
  }

  /** Clicks FIND TRAINS. */
  async search(): Promise<void> {
    await this.findTrainsButton.click();
  }

  /**
   * Clicks swap and waits for its ~0.5s animation to finish. Mid-animation both
   * fields can briefly show the same station; the site signals completion by
   * moving focus onto a station display.
   */
  async swapStations(): Promise<void> {
    await this.swapStationsButton.click();
    await expect(this.stationDisplays.and(this.page.locator(':focus'))).toHaveCount(1);
  }

  /** Round trip: both dates are picked in one range calendar before closing it. */
  private async selectDateRange(depart: Date, returning: Date): Promise<void> {
    await this.departDate.open();
    await this.departDate.pickDay(depart);
    await this.departDate.pickDay(returning);
    await this.departDate.close();
  }

  private async addTravelers(extra: TravelerCounts): Promise<void> {
    await this.travelers.open();
    for (const [type, count] of Object.entries(extra) as [TravelerType, number][]) {
      await this.travelers.add(type, count);
    }
    await this.travelers.done();
  }
}
