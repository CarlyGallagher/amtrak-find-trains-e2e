import { test, expect } from '@fixtures/test';
import { SEARCHES_THAT_FIND_STATIONS, TOWN_WITHOUT_STATION } from '@data/stationSearches';

test.describe('Find Trains: station search formats', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  for (const { description, query, expectedCodes } of SEARCHES_THAT_FIND_STATIONS) {
    test(`finds ${expectedCodes.join(', ')} when searching by ${description} ("${query}")`, async ({
      homePage,
    }) => {
      const { from } = homePage.findTrains;

      await from.typeSearch(query);

      for (const code of expectedCodes) {
        await expect(from.suggestionFor(code), `suggestion for ${code}`).toBeVisible();
      }
    });
  }

  test('a town without a station suggests locations but no stations', async ({ homePage }) => {
    const { from } = homePage.findTrains;

    await from.typeSearch(TOWN_WITHOUT_STATION.query);

    // Wait for this query's results before counting, so "zero" means none, not "not loaded yet".
    await expect(
      from.suggestions.filter({ hasText: TOWN_WITHOUT_STATION.location }).first(),
    ).toBeVisible();
    await expect(from.stationSuggestions).toHaveCount(0);
  });

  test('picking a town offers nearby stations and selects the chosen one', async ({ homePage }) => {
    const { from } = homePage.findTrains;
    const { query, location, nearbyStation, otherNearbyCode } = TOWN_WITHOUT_STATION;
    await from.typeSearch(query);

    await from.pickSuggestion(location);

    await expect(from.suggestionFor(nearbyStation.code)).toBeVisible();
    await expect(from.suggestionFor(otherNearbyCode)).toBeVisible();

    await from.chooseStation(nearbyStation);

    await expect(from.selectedStation).toContainText(nearbyStation.code);
  });
});
