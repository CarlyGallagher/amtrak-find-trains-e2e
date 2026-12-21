import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import { TripLeg } from './TripLeg';

/**
 * "Add Trip" / "Remove Trip" controls. Adding a trip switches the widget to
 * Multi-City and adds another leg (its own From/To/Depart Date row).
 */
export class MultiCityTrips extends BaseComponent {
  readonly addTripButton: Locator;
  readonly removeTripButton: Locator;
  /** One entry per trip leg, counted by From fields (works in every trip type). */
  readonly legs: Locator;

  constructor(page: Page, widget: Locator) {
    super(page, widget);
    this.addTripButton = widget.getByTestId('multi-city-add-trip').filter({ visible: true });
    this.removeTripButton = widget.getByTestId('multi-city-remove-trip').filter({ visible: true });
    this.legs = widget.getByTestId('fare-finder-from-station-field-page').filter({ visible: true });
  }

  /**
   * Trip leg by position (0 = first), once in Multi-City mode. Each Multi-City leg
   * renders in its own <farefinder-base> block; One-Way/Round-Trip have no such
   * block, which is why `legs` counts From fields instead.
   */
  leg(index: number): TripLeg {
    return new TripLeg(
      this.page,
      this.root.locator('farefinder-base').filter({ visible: true }).nth(index),
    );
  }

  async addTrip(): Promise<void> {
    await this.addTripButton.click();
  }

  /** Removes the most recently added leg. */
  async removeTrip(): Promise<void> {
    await this.removeTripButton.last().click();
  }
}
