# amtrak-find-trains-e2e

End-to-end UI tests for the **Find Trains** booking widget on [amtrak.com/home](https://www.amtrak.com/home), built with [Playwright](https://playwright.dev) and TypeScript.

The suite covers every control in the widget on desktop and mobile: stations, dates, travelers, trip types, multi-city trips, Use Points, coupons, Advanced Search, passenger assistance, search submission and accessibility. That is 84 tests, each run on 4 devices.

## Contents

- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Running the tests](#running-the-tests)
- [Project structure](#project-structure)
- [Adding tests for a new page or feature](#adding-tests-for-a-new-page-or-feature)
- [Design decisions](#design-decisions)
- [Known issues and findings](#known-issues-and-findings)
- [Next steps](#next-steps)

## Prerequisites

- [Node.js](https://nodejs.org) 20 or later (developed on 22)
- npm (included with Node.js)

## Setup

```bash
git clone https://github.com/CarlyGallagher/amtrak-find-trains-e2e.git
cd amtrak-find-trains-e2e
npm install
npx playwright install --with-deps chromium webkit
```

Environment settings are optional. To change them, copy the example file and edit it:

```bash
cp .env.example .env
```

| Variable        | Default                  | Purpose                                                                                                 |
| --------------- | ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `BASE_URL`      | `https://www.amtrak.com` | Site under test                                                                                         |
| `WORKERS`       | `1`                      | Tests run in parallel. Keep this low, because the tests run against a live production site.             |
| `RETRIES`       | `1`                      | Retries per failed test. A test that passes only on retry is reported as **flaky**.                     |
| `HEADED`        | `false`                  | Show browser windows while tests run                                                                    |
| `SUBMIT_SEARCH` | `false`                  | Enable the live search-submission test. Use only where automated traffic is allowed (see Known issues). |

## Running the tests

| Command                   | Runs                                                        |
| ------------------------- | ----------------------------------------------------------- |
| `npm test`                | Full suite on all devices                                   |
| `npm run test:smoke`      | Quick health check (`@smoke`)                               |
| `npm run test:regression` | Full regression set (`@regression`)                         |
| `npm run test:edge`       | Edge cases only (`@edge`)                                   |
| `npm run test:desktop`    | Desktop Chrome only                                         |
| `npm run test:mobile`     | Pixel 7, iPhone 15 and iPhone SE                            |
| `npm run test:headed`     | Desktop Chrome with a visible browser                       |
| `npm run test:ui`         | Playwright UI mode: pick tests and step through each action |
| `npm run report`          | Open the HTML report from the last run                      |

Run a single file with `npx playwright test tests/find-trains/multi-city.spec.ts`.

The full suite takes about 50 minutes with 1 worker and about 30 minutes with `WORKERS=2`. On failure, the report includes a screenshot, a video and a step-by-step trace.

> Run only one test run at a time in the same folder. Each run clears `test-results/` when it starts, which deletes the output of any run already in progress.

**Code quality:** `npm run check` runs the type check, lint and format check. `npm run format` fixes formatting.

### Devices

| Project               | Device                | Engine   |
| --------------------- | --------------------- | -------- |
| `desktop-chrome`      | Desktop Chrome        | Chromium |
| `mobile-chrome`       | Pixel 7               | Chromium |
| `mobile-safari`       | iPhone 15             | WebKit   |
| `mobile-safari-small` | iPhone SE (375 × 667) | WebKit   |

## Project structure

```
src/
  config/       env.ts: one source for settings (.env plus defaults)
  core/         BasePage, BaseComponent, popup handling: shared by every page
  pages/        Page objects: HomePage, GroupTravelPage
  components/   Reusable UI pieces: FindTrainsWidget and its parts
                (StationInput, DatePicker, TravelerSelector, AdvancedSearch, ...)
  network/      SearchApi: stub for the train-search service
  fixtures/     test.ts: the project's `test`, which provides page objects to every test
  data/         Test data: stations, trips (buildTrip), search inputs, known accessibility issues
  utils/        Date helpers and the accessibility scan
tests/
  find-trains/  One spec file per feature area
```

Tests import `test` and `expect` from `@fixtures/test`, not from `@playwright/test`. Tests never contain selectors. Everything they click or check goes through a page object.

Coding standards and working rules, for people and AI agents alike, are in [AGENTS.md](AGENTS.md). [CLAUDE.md](CLAUDE.md) points Claude Code to the same file.

```ts
test('round trip sends an outbound and a return leg', async ({ homePage, searchApi }) => {
  await searchApi.stub(500);
  await homePage.open();
  await homePage.findTrains.fill(buildTrip({ returnDate: daysFromToday(17) }));

  await homePage.findTrains.search();

  const { journeyRequest } = await searchApi.lastRequest();
  expect(journeyRequest.type).toBe('RT');
});
```

## Adding tests for a new page or feature

1. **Page:** create `src/pages/MyPage.ts` extending `BasePage`. Set `path` and implement `waitForReady()`.
2. **Components:** put reusable parts of the page in `src/components/`, extending `BaseComponent` and scoped to a root locator.
3. **Fixture:** add the page to `Pages` in `src/fixtures/test.ts` and register it, so tests receive it as an argument.
4. **Data:** add stations, inputs or builders to `src/data/`.
5. **Tests:** add `tests/<feature>/*.spec.ts` and tag each `describe` (`@smoke` or `@regression`, plus `@edge` for edge cases).

For locators, use `getByRole` first, so tests find elements the way users and screen readers do. Use `getByTestId` for elements with no unique accessible name; it reads Amtrak's own `amt-auto-test-id` attribute. Use CSS only as a last resort, with a comment explaining why.

A new site-wide popup needs one class implementing `DismissiblePopup`, added to `sitePopups` in `src/core/popups.ts`. No existing code changes.

## Design decisions

- **Page Object Model with composition.** `HomePage` contains `FindTrainsWidget`, which is built from small single-purpose components. A multi-city leg reuses the same `TripLeg` as the main row.
- **Fixtures (dependency injection).** Tests ask for `homePage`, `groupTravelPage` or `searchApi`, and Playwright creates them. Tests never build page objects themselves.
- **Network stubbing for submission.** On production, bot protection rejects searches from automated browsers (HTTP 403). `SearchApi` answers the search request inside the browser instead, so it never reaches Amtrak. Tests then check exactly what the widget sent: stations, dates, trip type, passengers and pricing. They also simulate failures and slow responses.
- **Safe for the live site.** Tests are read-only, never go past the search request, use 1 worker by default, and never try to get around bot protection.
- **Popups handled once.** The cookie banner is answered when a page opens. Other overlays are cleared automatically whenever they block an action (`page.addLocatorHandler`).
- **Dates relative to today**, in the site's timezone (America/New_York), so tests never go stale.
- **Data-driven tests.** Station-search formats and unrecognized inputs are lists in `src/data/`. Adding a case adds a test.
- **Accessibility.** axe-core scans the widget against WCAG 2.1 AA. Existing violations are recorded per rule with the number of elements affected (`src/data/knownAccessibilityIssues.ts`). The test fails if a rule affects more elements than recorded (a new problem) or fewer (fixed, so the list needs updating).
- **One rule for known defects.** Tests always assert the correct behaviour. Where the site is currently wrong, the test is marked `test.fail()` with the finding as its reason. It passes while the bug exists and flags when the bug is fixed. A test never treats a bug as the expected behaviour.
- **Flaky tests stay visible.** One retry by default. A test that passes only on retry is labelled flaky in the report rather than hidden.
- **Linting for test code.** ESLint with typescript-eslint and eslint-plugin-playwright catches un-awaited actions, fixed waits and forced clicks.

## Known issues and findings

Found while building the suite. Unless noted, each defect has a test that asserts the correct behaviour and is marked as an expected failure (`test.fail()`) until it is fixed.

| Area                     | Finding                                                                                                                                                                                                                                                                     |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search submission        | Production bot protection rejects automated searches (HTTP 403 with "We've experienced an unknown error"). Expected security behaviour, not a defect. Submission is tested with a stubbed search service, and the live test is opt-in (`SUBMIT_SEARCH=true`).               |
| Coupon                   | An unrecognized code shows **"Something is wrong with the system. Please try again later."**, while the server's response says the coupon _does not exist_. The message suggests an outage instead of an invalid code. The search is correctly blocked.                     |
| Multi-City               | With an added trip left empty, FIND TRAINS stays enabled. The search sends only the filled trip and gives no warning.                                                                                                                                                       |
| Same station             | The same station can be chosen for From and To. FIND TRAINS is correctly disabled, but no message explains why.                                                                                                                                                             |
| Validation               | **Chrome (desktop and Android):** punctuation-only text (`!!!`) shows no "Enter a valid station" message on leaving the field. Safari usually shows it, but not every time. Other unrecognized text (letters, an HTML tag, very long text) shows it on every browser.       |
| Travelers                | The only adult can be removed on a fresh page, but not after **Reset**. Removing it correctly shows "Add at least one adult" and disables Done. The inconsistency itself is not yet covered by a test.                                                                      |
| Travelers (group limit)  | Groups of 9 or more non-infant travelers cannot book online, which is expected. But if the group includes a youth, child or infant, only the "must travel with an adult" reminder appears, not the "Call 1-800-USA-RAIL" message, so nothing explains why Done is disabled. |
| Keyboard (accessibility) | Station suggestions cannot be chosen with the keyboard. Arrow keys don't highlight an option and Enter does nothing.                                                                                                                                                        |
| Screen readers           | Selected Advanced Search time slots are shown only by colour (no `aria-pressed`), so screen readers cannot tell which are on.                                                                                                                                               |
| axe-core (WCAG 2.1 AA)   | 5 rules fail on 13 elements in the widget. Critical: `aria-allowed-attr` (5), `aria-required-children` (1). Serious: `color-contrast` (4), `label-content-name-mismatch` (1), `nested-interactive` (2). Tracked by the baseline test.                                       |
| Time-of-day filter       | Not included in the search request; presumably applied on the results page. An observation rather than a defect, and not verifiable from the widget.                                                                                                                        |

## Next steps

- **CI with GitHub Actions.** Run `npm run check` and `@smoke` on every pull request, and the full suite nightly. Set `RETRIES=1`, upload the HTML report and traces as artifacts, and shard across machines to cut run time.
- **Test environment with automation allowed.** Point `BASE_URL` at staging, or have the security team allowlist test traffic, and set `SUBMIT_SEARCH=true` to run the live end-to-end submission test.
- **Contract checks for the search API.** Validate the stubbed request against Amtrak's API schema, so the stub can't drift from the real service.
- **Valid coupon path.** Add a test coupon from the business, or stub a documented success response, to cover a successful coupon.
- **Results page.** Add a page object and tests for the time-of-day filter and fares once submission is allowed.
- **Browsers and devices.** Add Firefox, desktop Safari and Edge, and run on real devices (for example BrowserStack) alongside emulation.
- **Visual regression.** Add screenshot comparison (`toHaveScreenshot`) for the widget's key states.
- **Accessibility.** Extend the axe scan to other pages, and remove entries from the known-issues list as they are fixed.
- **Login-dependent features.** For features behind sign-in, add a setup project that logs in once and saves `storageState`, with credentials kept in `.env` or CI secrets.
