import type { Page } from '@playwright/test';

/**
 * Parent class for every page object.
 *
 * Each page declares its `path` and how to tell it has finished loading
 * (`waitForReady`). `open()` combines the two so tests never act on a
 * half-loaded page.
 */
export abstract class BasePage {
  /** Path relative to BASE_URL, e.g. '/home'. */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /**
   * Navigates to this page and waits until it is usable.
   * Waits for DOMContentLoaded rather than the full `load` event: third-party
   * scripts (ads, analytics, chat) can delay `load` without affecting the page
   * under test. `waitForReady()` then waits for what actually matters.
   */
  async open(): Promise<void> {
    await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
    await this.waitForReady();
  }

  /** Resolves once the page's key content is visible and interactive. */
  abstract waitForReady(): Promise<void>;
}
