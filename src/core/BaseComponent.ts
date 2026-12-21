import type { Locator, Page } from '@playwright/test';

/**
 * Parent class for every reusable UI component (station input, date picker, ...).
 *
 * A component is scoped to a `root` locator: all of its element lookups start
 * inside that root, so two components with similar buttons never collide.
 */
export abstract class BaseComponent {
  constructor(
    protected readonly page: Page,
    readonly root: Locator,
  ) {}

  /** Waits until the component is visible on screen. */
  async waitUntilVisible(): Promise<void> {
    await this.root.waitFor({ state: 'visible' });
  }
}
