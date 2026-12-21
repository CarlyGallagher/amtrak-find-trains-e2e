import { test, expect } from '@fixtures/test';
import { KNOWN_WIDGET_ACCESSIBILITY_ISSUES } from '@data/knownAccessibilityIssues';
import { scanAccessibility } from '@utils/accessibility';

test.describe('Find Trains: accessibility', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('widget accessibility matches the known-issues baseline (WCAG 2.1 AA)', async ({
    homePage,
    page,
  }, testInfo) => {
    const found = await scanAccessibility(page, homePage.findTrains.root, testInfo);

    const known = KNOWN_WIDGET_ACCESSIBILITY_ISSUES;
    const newOrWorse = Object.entries(found).filter(
      ([rule, count]) => count > (known[rule]?.elements ?? 0),
    );
    const fixedOrBetter = Object.entries(known)
      .filter(([rule, issue]) => (found[rule] ?? 0) < issue.elements)
      .map(([rule, issue]) => [rule, issue.elements]);
    expect
      .soft(newOrWorse, 'New violations [rule, elements]; see accessibility-scan.json')
      .toEqual([]);
    expect
      .soft(fixedOrBetter, 'Known issues fixed or reduced: update knownAccessibilityIssues.ts')
      .toEqual([]);
  });

  test('Escape closes the station suggestions', async ({ homePage }) => {
    const { from } = homePage.findTrains;
    await from.typeSearch('Bost');
    await expect(from.suggestions.first()).toBeVisible();

    await from.pressEscape();

    await expect(from.suggestions).toHaveCount(0);
  });

  test('station suggestions can be chosen with the keyboard', async ({ homePage }) => {
    test.fail(
      true,
      'Known issue: Arrow Down does not highlight a suggestion and Enter does nothing, so ' +
        'keyboard-only users cannot pick a station. This test will flag when it is fixed.',
    );
    const { from } = homePage.findTrains;
    await from.typeSearch('Philadelphia');

    await from.chooseFirstSuggestionWithKeyboard();

    await expect(from.selectedStation).toBeVisible({ timeout: 5_000 });
  });

  test('selected time slots are announced to screen readers', async ({ homePage }) => {
    test.fail(
      true,
      'Known issue: selection is shown only by colour (CSS class), with no aria-pressed, so ' +
        'screen readers cannot tell which slots are on. This test will flag when it is fixed.',
    );
    const { advancedSearch } = homePage.findTrains;
    await advancedSearch.open();

    await advancedSearch.toggleTimeSlot('6a-12p');

    await expect(advancedSearch.timeSlot('6a-12p')).toHaveAttribute('aria-pressed', 'true', {
      timeout: 3_000,
    });
  });
});
