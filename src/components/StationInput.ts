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
  /** The text box the user types into (replaced by the station display once chosen). */
  readonly textBox: Locator;
  /** Summary shown once a station is chosen (Amtrak: "station plate"). */
  readonly selectedStation: Locator;
  /** All suggestions shown while typing (stations and locations). */
  readonly suggestions: Locator;
  /** Shown in place of suggestions when nothing matches the text. */
  readonly noStationsFound: Locator;
  /** The open suggestion list (rendered outside the field, so looked up page-wide). */
  private readonly suggestionList: Locator;
  /** Only station suggestions: these always end in a code, e.g. "(PHL)"; locations never do. */
  readonly stationSuggestions: Locator;

  constructor(page: Page, root: Locator, scope: Locator, direction: StationDirection) {
    super(page, root);
    this.textBox = root.locator('input');
    this.selectedStation = scope
      .getByTestId('refine-search-from&to')
      .and(page.locator(`[aria-label$=" ${direction}"]`));
    this.suggestionList = page.getByRole('listbox').filter({ visible: true });
    this.suggestions = this.suggestionList.getByRole('option');
    this.stationSuggestions = this.suggestions.filter({ hasText: /\([A-Z]{3}\)/ });
    this.noStationsFound = page.getByText('No stations found.').filter({ visible: true });
  }

  /** Station suggestion for a specific station code. */
  suggestionFor(code: string): Locator {
    return this.suggestions.filter({ hasText: `(${code})` });
  }

  /** Types the station's search text and chooses it from the suggestions. */
  async select(station: Station): Promise<void> {
    await this.typeSearch(station.searchText);
    await this.chooseStation(station);
  }

  /**
   * Clicks the visible suggestion for this station and waits for the widget to settle.
   *
   * The site finishes processing a selection by moving focus onto the selected
   * display. Acting before that (e.g. pressing swap) can corrupt the widget
   * state, so we wait for it.
   */
  async chooseStation(station: Station): Promise<void> {
    await this.suggestionFor(station.code).click();
    await expect(this.selectedStation).toContainText(station.code);
    await expect(this.selectedStation).toBeFocused();
  }

  /** Clicks a suggestion by its exact text, e.g. the location "Hershey, PA". */
  async pickSuggestion(text: string): Promise<void> {
    await this.suggestionList.getByRole('option', { name: text, exact: true }).click();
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

  /** Keyboard selection: highlight the first suggestion with Arrow Down, then Enter. */
  async chooseFirstSuggestionWithKeyboard(): Promise<void> {
    await this.suggestions.first().waitFor();
    await this.textBox.press('ArrowDown');
    await this.textBox.press('Enter');
  }

  /** Presses Escape in the text box (closes the suggestion list). */
  async pressEscape(): Promise<void> {
    await this.textBox.press('Escape');
  }

  /** Moves focus out of the text box (like pressing Tab), which triggers validation. */
  async leave(): Promise<void> {
    await this.textBox.press('Tab');
  }
}
