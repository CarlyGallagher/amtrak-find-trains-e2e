import type { Locator } from '@playwright/test';

/**
 * Max time a popup's own clicks/waits may take. Kept short so a click blocked by
 * another popup fails fast and the next dismissal round can clear the blocker.
 */
export const POPUP_ACTION_TIMEOUT = 5_000;

/**
 * Contract for any overlay that can block the page and be closed
 * (cookie consent, promo banners, survey prompts, ...).
 */
export interface DismissiblePopup {
  /** Element whose visibility means "this popup is in the way". */
  readonly trigger: Locator;
  /** Closes the popup and waits until it no longer blocks the page. */
  dismiss(): Promise<void>;
}
