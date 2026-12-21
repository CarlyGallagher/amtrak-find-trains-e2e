import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '@core/BaseComponent';

/** "Use Points" switch: pay with Guest Rewards points instead of money. */
export class UsePointsToggle extends BaseComponent {
  /** The switch itself; use toBeChecked()/not.toBeChecked() to assert its state. */
  readonly switch: Locator;

  /** @param scope where the switch lives: the widget, or the Advanced Search panel */
  constructor(page: Page, scope: Locator) {
    super(page, scope);
    this.switch = scope.getByRole('switch', { name: 'Use Points' }).filter({ visible: true });
  }

  async turnOn(): Promise<void> {
    await this.switch.check();
  }

  async turnOff(): Promise<void> {
    await this.switch.uncheck();
  }
}
