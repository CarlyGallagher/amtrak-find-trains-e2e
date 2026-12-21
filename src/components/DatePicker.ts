import { expect, type Locator, type Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import { toCalendarLabel, toMonthHeading } from '@utils/dates';

/** Safety limit when paging forward; Amtrak sells about 11 months ahead. */
const MAX_MONTHS_AHEAD = 24;

/**
 * Calendar popup (ng-bootstrap datepicker). Shows two months on desktop and one
 * on mobile; navigation logic below works for both. In round-trip mode it acts
 * as a range picker (see pickDay).
 */
export class DatePicker extends BaseComponent {
  /**
   * Month headings currently drawn, e.g. "January 2027": two on desktop, every
   * bookable month on mobile. `.ngb-dp-month-name` is ng-bootstrap's own class.
   */
  readonly monthHeadings: Locator;
  private readonly nextMonthButton: Locator;
  /** Closes the calendar; disabled in round-trip mode until both dates are picked. */
  readonly doneButton: Locator;

  /**
   * @param opener element that opens this calendar (e.g. the "Depart Date" label)
   * @param field  text box that displays the chosen date (e.g. "1/2/2027")
   */
  constructor(
    page: Page,
    private readonly opener: Locator,
    readonly field: Locator,
  ) {
    super(page, page.locator('ngb-datepicker').filter({ visible: true }));
    this.monthHeadings = this.root.locator('.ngb-dp-month-name');
    this.nextMonthButton = this.root.getByRole('button', { name: 'Next month' });
    this.doneButton = page
      .getByRole('button', { name: 'Done', exact: true })
      .filter({ visible: true });
  }

  async open(): Promise<void> {
    await this.opener.click();
    await this.waitUntilVisible();
  }

  /**
   * Day cell for a date. Filler cells from neighbouring months share the same
   * label but have no visible day number, so they are filtered out.
   */
  day(date: Date): Locator {
    return this.root
      .getByRole('gridcell', { name: toCalendarLabel(date), exact: true })
      .filter({ hasText: /\d/ });
  }

  /** Days that can still be booked (enabled cells with a day number). */
  get availableDays(): Locator {
    return this.root
      .getByRole('gridcell')
      .filter({ hasText: /\d/ })
      .and(this.page.locator('[aria-disabled="false"]'));
  }

  /** True if a later month can be shown (desktop "Next month" is enabled). Mobile has no paging. */
  async canGoToNextMonth(): Promise<boolean> {
    return (await this.nextMonthButton.isVisible()) && (await this.nextMonthButton.isEnabled());
  }

  /** Shows the last bookable month: pages forward until "Next month" is disabled (desktop). */
  async goToLastMonth(): Promise<void> {
    for (let i = 0; i < MAX_MONTHS_AHEAD && (await this.canGoToNextMonth()); i++) {
      await this.showNextMonth();
    }
  }

  /** Date of the last bookable day; call after goToLastMonth(). */
  async lastAvailableDate(): Promise<Date> {
    const label = await this.availableDays.last().getAttribute('aria-label');
    if (!label) throw new Error('Last available day has no aria-label');
    const date = new Date(label); // e.g. "Friday, November 19, 2027"
    date.setHours(12);
    return date;
  }

  /** Opens the calendar, picks a single date and closes (one-way trips). */
  async select(date: Date): Promise<void> {
    await this.open();
    await this.pickDay(date);
    await this.close();
  }

  /**
   * Pages forward to the date's month and clicks the day, leaving the calendar
   * open. In round-trip mode the calendar is a range picker: pick the depart day,
   * then the return day, then close() (Done is disabled until both are picked).
   */
  async pickDay(date: Date): Promise<void> {
    await this.goToMonthOf(date);
    await this.day(date).click();
  }

  async close(): Promise<void> {
    await this.doneButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }

  /**
   * Shows the month containing `date`. Reads the drawn month headings, then
   * clicks "Next month" once and waits for the headings to change before
   * deciding again, so a slow render can never cause an extra click.
   */
  private async goToMonthOf(date: Date): Promise<void> {
    const target = toMonthHeading(date);
    await expect(this.monthHeadings.first()).toBeVisible();
    for (let i = 0; i < MAX_MONTHS_AHEAD; i++) {
      if ((await this.monthHeadings.allInnerTexts()).some((h) => h.trim() === target)) return;
      await this.showNextMonth();
    }
    throw new Error(`Calendar never showed ${target}`);
  }

  /** Clicks "Next month" and waits until the calendar has actually moved on. */
  private async showNextMonth(): Promise<void> {
    const firstShown = await this.monthHeadings.first().innerText();
    await this.nextMonthButton.click();
    await expect(this.monthHeadings.first()).not.toHaveText(firstShown);
  }
}
