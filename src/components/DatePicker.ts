import { expect, type Locator, type Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import { toCalendarLabel } from '@utils/dates';

/** Safety limit when paging forward; Amtrak sells about 11 months ahead. */
const MAX_MONTHS_AHEAD = 24;

/**
 * Calendar popup (ng-bootstrap datepicker). Shows two months on desktop and one
 * on mobile; navigation logic below works for both. In round-trip mode it acts
 * as a range picker (see pickDay).
 */
export class DatePicker extends BaseComponent {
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

  /** The day cell for a date, only if it can be booked. */
  bookableDay(date: Date): Locator {
    return this.day(date).and(this.page.locator('[aria-disabled="false"]'));
  }

  /**
   * Shows the last bookable month. Desktop pages forward until "Next month" is
   * disabled; the mobile calendar is one scrolling list, so nothing to do there.
   */
  async goToLastMonth(): Promise<void> {
    for (let i = 0; i < MAX_MONTHS_AHEAD; i++) {
      if (!(await this.nextMonthButton.isVisible()) || !(await this.nextMonthButton.isEnabled())) {
        return;
      }
      await this.nextMonthButton.click();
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

  private async goToMonthOf(date: Date): Promise<void> {
    const target = this.day(date);
    await expect(async () => {
      if (!(await target.isVisible())) await this.nextMonthButton.click();
      await expect(target).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
  }
}
