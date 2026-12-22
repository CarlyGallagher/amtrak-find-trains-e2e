import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import type { TravelerCounts, TravelerType } from '@data/travelers';

const DONE_BUTTON_ID = 'traveler-component-discount-done-button';

/** Amtrak's test-id spelling for each traveler type (note: "infants"). */
const TEST_ID_KEY: Record<TravelerType, string> = {
  adult: 'adult',
  senior: 'senior',
  youth: 'youth',
  child: 'child',
  infant: 'infants',
};

/**
 * "N Traveler(s)" control with +/- counters per passenger type.
 *
 * The panel renders inline under the widget on desktop but as a full-screen
 * modal outside the widget on mobile, so the panel (this component's root) is
 * found page-wide: the innermost block holding the "Travelers" heading and the
 * Done button. Only the toggle is scoped to the widget.
 */
export class TravelerSelector extends BaseComponent {
  /** Toggle button; its accessible name summarises the total, e.g. "2 Travelers ...". */
  readonly summary: Locator;
  /** Rule messages inside the panel, e.g. "Add at least one adult 18 years old or older." */
  readonly warnings: Locator;
  /** Disabled while the selection breaks a rule (e.g. a child with no adult). */
  readonly doneButton: Locator;
  private readonly resetButton: Locator;

  constructor(page: Page, widget: Locator) {
    super(
      page,
      page
        .locator('div')
        .filter({ has: page.getByRole('heading', { name: 'Travelers', level: 4 }) })
        .filter({ has: page.getByTestId(DONE_BUTTON_ID) })
        .last(),
    );
    this.summary = widget.getByTestId('traveler-dropdown-button').filter({ visible: true });
    this.doneButton = this.root.getByTestId(DONE_BUTTON_ID).filter({ visible: true });
    this.resetButton = this.root.getByTestId('traveler-clear').filter({ visible: true });
    // Panel-scoped, so page-level alerts (e.g. the chat widget's) are excluded.
    this.warnings = this.root
      .getByRole('alert')
      .filter({ hasText: /\S/ })
      .filter({ visible: true });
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

  /** Adds travelers on top of the default adult, e.g. { child: 2, infant: 1 }. */
  async addGroup(counts: TravelerCounts): Promise<void> {
    for (const [type, count] of Object.entries(counts) as [TravelerType, number][]) {
      await this.add(type, count);
    }
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
  }

  async done(): Promise<void> {
    await this.doneButton.click();
    await this.doneButton.waitFor({ state: 'hidden' });
  }
}
