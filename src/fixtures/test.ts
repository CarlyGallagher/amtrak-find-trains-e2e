import { test as base, type Page } from '@playwright/test';
import type { DismissiblePopup } from '@core/DismissiblePopup';
import { handlePopupsAutomatically, sitePopups } from '@core/popups';
import { HomePage } from '@pages/HomePage';

type Options = {
  /** Popups closed automatically when they block an action. Override per test with test.use(). */
  popupsToDismiss: (page: Page) => DismissiblePopup[];
};

type Pages = {
  homePage: HomePage;
};

/**
 * Project-wide `test`: import this (not @playwright/test) in every spec.
 * To support a new page, add it to `Pages` and register a fixture below.
 */
export const test = base.extend<Options & Pages>({
  // Wrapped in a fixture function because the option's value is itself a function.
  popupsToDismiss: [async ({}, use) => use(sitePopups), { option: true }],

  page: async ({ page, popupsToDismiss }, use) => {
    await handlePopupsAutomatically(page, popupsToDismiss(page));
    await use(page);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});

export { expect } from '@playwright/test';
