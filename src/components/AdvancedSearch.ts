import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';
import { UsePointsToggle } from './UsePointsToggle';

/** Departure time windows offered by the Advanced Search panel. */
export type TimeSlot = '12a-6a' | '6a-12p' | '12p-6p' | '6p-12a';

/**
 * "Advanced Search" panel: time-of-day filters plus a second Use Points switch.
 *
 * Inline dropdown on desktop, full-screen dialog on mobile (outside the widget),
 * so the panel is looked up page-wide. Its container has no test id; the
 * `advanced-options-dropdown` class is the only stable hook.
 */
export class AdvancedSearch extends BaseComponent {
  /** The "Advanced Search" button in the widget that opens the panel. */
  readonly openButton: Locator;
  readonly allDayButton: Locator;
  /**
   * Time slots currently selected. The site marks selection only with an
   * `active` CSS class (no aria-pressed), so this is the one way to read it.
   */
  readonly selectedTimeSlots: Locator;
  /** The panel's own Use Points switch; stays in sync with the widget's switch. */
  readonly usePoints: UsePointsToggle;
  private readonly doneButton: Locator;
  private readonly closeButton: Locator;

  constructor(page: Page, widget: Locator) {
    super(page, page.locator('.advanced-options-dropdown').filter({ visible: true }));
    this.openButton = widget
      .getByTestId('fare-finder-advancedropdown-button')
      .filter({ visible: true });
    this.allDayButton = this.root.getByTestId('time-of-day-all-day-button');
    this.selectedTimeSlots = this.root
      .getByTestId('time-of-day-button')
      .and(page.locator('.active'));
    this.usePoints = new UsePointsToggle(page, this.root);
    this.doneButton = this.root.getByTestId('fare-finder-options-apply-button');
    this.closeButton = this.root.getByRole('button', { name: 'Close' });
  }

  /** One time-of-day button, e.g. timeSlot('6a-12p'). */
  timeSlot(slot: TimeSlot): Locator {
    return this.root.getByRole('button', { name: `filter trains by Time of Day:${slot}` });
  }

  async open(): Promise<void> {
    await this.openButton.click();
    await this.waitUntilVisible();
    await this.waitForOpenAnimation();
  }

  /**
   * On mobile the panel fades/slides in as a dialog; taps during that animation
   * were occasionally lost on WebKit. Waits for the dialog's finite CSS
   * animations/transitions to finish (desktop has none, so this returns at once).
   */
  private async waitForOpenAnimation(): Promise<void> {
    await this.root.evaluate(async (panel) => {
      const container = panel.closest('[role="dialog"]') ?? panel;
      const running = container
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
      await Promise.allSettled(running.map((a) => a.finished));
    });
  }

  /** Clicks a time slot; clicking a selected slot again deselects it. */
  async toggleTimeSlot(slot: TimeSlot): Promise<void> {
    await this.timeSlot(slot).click();
  }

  async selectAllDay(): Promise<void> {
    await this.allDayButton.click();
  }

  /** Applies the choices with Done. */
  async done(): Promise<void> {
    await this.doneButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }

  /** Closes the panel with the X button. */
  async close(): Promise<void> {
    await this.closeButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }
}
