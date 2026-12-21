import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page, TestInfo } from '@playwright/test';

/** WCAG 2.1 levels A and AA: the usual legal/industry accessibility target. */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * Runs an axe-core accessibility scan on part of the page and attaches the
 * full results to the test report. Returns each failed rule id with the number
 * of elements that fail it.
 */
export async function scanAccessibility(
  page: Page,
  region: Locator,
  testInfo: TestInfo,
): Promise<Record<string, number>> {
  // axe takes a CSS selector, so the region must carry Amtrak's test id.
  const testId = await region.getAttribute('amt-auto-test-id');
  if (!testId) throw new Error('scanAccessibility: region has no amt-auto-test-id');
  const selector = `[amt-auto-test-id="${testId}"]`;
  const results = await new AxeBuilder({ page }).include(selector).withTags(WCAG_TAGS).analyze();
  await testInfo.attach('accessibility-scan.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  return Object.fromEntries(results.violations.map((v) => [v.id, v.nodes.length]));
}
