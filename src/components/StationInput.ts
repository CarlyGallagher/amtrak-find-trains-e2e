import { expect, type Locator, type Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import type { Station } from '@data/stations';

export type StationDirection = 'From' | 'To';

/**
 * From/To station autocomplete.
 *
 * Two states:
 *  - empty: a text box with a suggestion list (role=listbox) while typing
 *  - selected: the text box is replaced by a summary display that Amtrak calls
 *    a "station plate" (code + city), labelled e.g. "New York, NY From"
 */
export class StationInput extends BaseComponent {
  private readonly textBox: Locator;
  /** Summary shown once a station is chosen (Amtrak: "station plate"). */
  readonly selectedStation: Locator;
  /** Suggestions shown while typing. */
  readonly suggestions: Locator;

  constructor(
    page: Page,
    root: Locator,
    scope: Locator,
    readonly direction: StationDirection,
  ) {
    super(page, root);
    this.textBox = root.locator('input');
    this.selectedStation = scope
      .getByTestId('refine-search-from&to')
      .and(page.locator(`[aria-label$=" ${direction}"]`));
    this.suggestions = page.getByRole('listbox').filter({ visible: true }).getByRole('option');
  }

  /**
   * Types the station's search text, picks the suggestion ending in its code and
   * waits for the widget to settle (selected display rendered and focused).
   */
  async select(station: Station): Promise<void> {
    await this.typeSearch(station.searchText);
    await this.suggestions.filter({ hasText: `(${station.code})` }).click();
    await expect(this.selectedStation).toContainText(station.code);
  }

  /**
   * Enters search text into the empty text box without choosing a suggestion.
   *
   * Uses fill() rather than key-by-key typing: the site can move focus back to a
   * previously selected station while typing, which would redirect keystrokes
   * into the wrong field. fill() writes to this box directly and still fires the
   * input event that triggers suggestions.
   */
  async typeSearch(text: string): Promise<void> {
    await this.textBox.click();
    await this.textBox.fill(text);
  }
}
