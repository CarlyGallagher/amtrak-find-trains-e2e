import { test as base } from '@playwright/test';
import { handlePopupsAutomatically } from '@core/popups';
import { SearchApi } from '@network/SearchApi';
import { GroupTravelPage } from '@pages/GroupTravelPage';
import { HomePage } from '@pages/HomePage';

type Pages = {
  homePage: HomePage;
  groupTravelPage: GroupTravelPage;
};

type Network = {
  /** Stub for the train-search service behind FIND TRAINS. */
  searchApi: SearchApi;
};

/**
 * Project-wide `test`: import this (not @playwright/test) in every spec.
 * To support a new page, add it to `Pages` and register a fixture below.
 */
export const test = base.extend<Pages & Network>({
  page: async ({ page }, use) => {
    await handlePopupsAutomatically(page);
    await use(page);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  groupTravelPage: async ({ page }, use) => {
    await use(new GroupTravelPage(page));
  },

  searchApi: async ({ page }, use) => {
    await use(new SearchApi(page));
  },
});

export { expect } from '@playwright/test';
