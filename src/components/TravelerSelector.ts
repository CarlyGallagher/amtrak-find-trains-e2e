import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';

export type TravelerType = 'adult' | 'senior' | 'youth' | 'child' | 'infant';

/** Amtrak's test-id spelling for each traveler type (note: "infants"). */
const TEST_ID_KEY: Record<TravelerType, string> = {
  adult: 'adult',
  senior: 'senior',
  youth: 'youth',
  child: 'child',
  infant: 'infants',
};

/** "N Traveler(s)" dropdown with +/- counters per passenger type. */
export class TravelerSelector extends BaseComponent {
  /** Toggle button; its accessible name summarises the total, e.g. "2 Travelers ...". */
  readonly summary: Locator;
  private readonly doneButton: Locator;
  private readonly resetButton: Locator;

  constructor(page: Page, scope: Locator) {
    super(page, scope);
    this.summary = scope.getByTestId('traveler-dropdown-button').filter({ visible: true });
    this.doneButton = scope
      .getByTestId('traveler-component-discount-done-button')
      .filter({ visible: true });
    this.resetButton = scope.getByTestId('traveler-clear').filter({ visible: true });
  }

  async open(): Promise<void> {
    await this.summary.click();
    await this.doneButton.waitFor();
  }

  addButton(type: TravelerType): Locator {
    return this.root
      .getByTestId(`traveler-component-${TEST_ID_KEY[type]}-incr-button`)
      .filter({ visible: true });
  }

  removeButton(type: TravelerType): Locator {
    return this.root
      .getByTestId(`traveler-component-${TEST_ID_KEY[type]}-dcr-button`)
      .filter({ visible: true });
  }

  async add(type: TravelerType, count = 1): Promise<void> {
    for (let i = 0; i < count; i++) await this.addButton(type).click();
  }

  async remove(type: TravelerType, count = 1): Promise<void> {
    for (let i = 0; i < count; i++) await this.removeButton(type).click();
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
  }

  async done(): Promise<void> {
    await this.doneButton.click();
    await this.doneButton.waitFor({ state: 'hidden' });
  }
}
