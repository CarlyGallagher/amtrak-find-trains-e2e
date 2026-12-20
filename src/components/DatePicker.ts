import { expect, type Locator, type Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import { toCalendarLabel } from '@utils/dates';

/**
 * Calendar popup (ng-bootstrap datepicker). Shows two months on desktop and one
 * on mobile; navigation logic below works for both.
 */
export class DatePicker extends BaseComponent {
  readonly previousMonthButton: Locator;
  readonly nextMonthButton: Locator;
  private readonly doneButton: Locator;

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
    this.previousMonthButton = this.root.getByRole('button', { name: 'Previous month' });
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

  /** Opens the calendar, pages forward to the date's month, picks it and closes. */
  async select(date: Date): Promise<void> {
    await this.open();
    await this.goToMonthOf(date);
    await this.day(date).click();
    await this.close();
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
