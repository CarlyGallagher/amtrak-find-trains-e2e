import type { Page } from '@playwright/test';
import { CookieBanner } from '@components/CookieBanner';
import { PromoBanner } from '@components/PromoBanner';
import type { DismissiblePopup } from './DismissiblePopup';

/**
 * Popups known to appear across amtrak.com, in stacking order: topmost first.
 * Add new ones here.
 */
export const sitePopups = (page: Page): DismissiblePopup[] => [
  new CookieBanner(page),
  new PromoBanner(page),
];

const MAX_DISMISS_ROUNDS = 3;

/**
 * Registers handlers so that whenever any popup would block a click/fill,
 * Playwright first clears every visible popup, then continues the action.
 *
 * Popups are cleared together, topmost first, in up to MAX_DISMISS_ROUNDS
 * rounds: they can stack or appear late (e.g. the cookie banner sliding in over
 * the promo banner's close button mid-click), and Playwright does not run one
 * handler from inside another. A blocked dismissal fails fast and the next round
 * clears the blocker first.
 * Docs: https://playwright.dev/docs/api/class-page#page-add-locator-handler
 */
export async function handlePopupsAutomatically(
  page: Page,
  popups: DismissiblePopup[] = sitePopups(page),
): Promise<void> {
  const dismissAllVisible = async (): Promise<void> => {
    for (let round = 1; round <= MAX_DISMISS_ROUNDS; round++) {
      const visible = await visiblePopups(popups);
      if (visible.length === 0) return;
      for (const popup of visible) {
        await popup.dismiss().catch(() => {
          // Blocked by a popup that appeared meanwhile; the next round handles it.
        });
      }
    }
  };

  for (const popup of popups) {
    await page.addLocatorHandler(popup.trigger, dismissAllVisible);
  }
}

async function visiblePopups(popups: DismissiblePopup[]): Promise<DismissiblePopup[]> {
  const flags = await Promise.all(popups.map((popup) => popup.trigger.isVisible()));
  return popups.filter((_, i) => flags[i]);
}
