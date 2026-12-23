# AGENTS.md

Instructions for AI coding agents working in this repository. Humans are welcome to read it too; [README.md](README.md) is the user-facing guide.

This is a Playwright + TypeScript end-to-end UI suite for the **Find Trains** widget on amtrak.com, run on desktop and mobile. It is built to grow: other Amtrak features should be added with the same structure.

## Commands

```bash
npm run check          # typecheck + lint + format check: must pass before any commit
npm run format         # fix formatting
npm test               # full suite, all 4 devices
npx playwright test tests/find-trains/travelers.spec.ts   # one spec file
npx playwright test --only-changed                         # specs touched since last commit
npx playwright test -g "name" --project=desktop-chrome    # one test, one device
```

Devices (Playwright projects): `desktop-chrome`, `mobile-chrome`, `mobile-safari`, `mobile-safari-small`.

## Working rules

1. **Check for duplicates every time a file changes.** Before finishing any change, search the codebase so that no two files, classes or functions do the same job:
   - For each new or changed function, locator, constant or data value, `grep` the repo for the same name, the same selector/test id, the same literal text and the same logic.
   - Look in the obvious homes: `src/core/` (shared base behaviour), `src/components/` (UI pieces), `src/utils/` (helpers), `src/data/` (test data), `src/fixtures/test.ts`.
   - If something equivalent exists, reuse or extend it and delete the copy. If two places have drifted into doing the same thing, merge them into one.
   - Also check for leftovers the change made unused (locators, exports, data entries, imports) and remove them.
   - Say in your summary what you checked and what you merged or removed.
2. **Run `npm run check`** after every change. Report results honestly with numbers: what ran, on which devices, and how many passed, failed, were flaky or were skipped.
3. **Run only the affected tests while working.** Run the changed spec files (or `--only-changed`) on all 4 devices before calling work done. Run the full suite once before opening a pull request, not after every edit.
4. **"Hold off" means stop.** When the owner puts something on hold, do not create it, draft it or start it until they say how to proceed.
5. **Apply review feedback everywhere it fits.** When a reviewer flags a pattern in one place, search the whole suite for the same pattern and fix every instance, not only the lines they named.
6. **Commit only when asked.** Never commit to `main`; work on a feature branch and open a pull request.
   - **"Send it" means commit, push and open a pull request**, with no further confirmation. First finish the pre-commit checks (see Commits and pull requests), then check the pull request state: if the branch's pull request is open, push to it; if it is merged or closed, open a new one.
7. **Keep the README in sync**: the test count, project structure and known-issues table must match the code.

## Architecture: Page Object Model

```
src/
  core/        BasePage, BaseComponent, popup handling: shared by every page
  components/  one class per UI piece (StationInput, DatePicker, TravelerSelector, ...)
  pages/       one class per page; composes components (HomePage.findTrains)
  fixtures/    test.ts: the project-wide `test` with page objects injected
  network/     request stubs and inspection (SearchApi)
  data/        test data and known-issue baselines, no logic
  utils/       pure helpers (dates, accessibility scan)
  config/      env.ts: settings read from environment variables
tests/<feature>/*.spec.ts
```

- **Pages and components hold all locators and UI actions. Specs hold none.** A spec never calls `page.locator(...)` or `page.getByTestId(...)` directly; if a test needs an element, add it to the right component.
- **Components are composed, not inherited deep.** `FindTrainsWidget` is built from `TripLeg`, `TravelerSelector`, `DatePicker`, etc. Every component extends `BaseComponent` and scopes its lookups to its `root`.
- **Specs import `test` and `expect` from `@fixtures/test`**, never from `@playwright/test`. Register new pages as fixtures there.
- **Use the path aliases** (`@core/*`, `@components/*`, `@pages/*`, `@data/*`, `@utils/*`, `@network/*`, `@fixtures/*`, `@config/*`), not long relative paths.
- **A new feature** gets a page class in `src/pages/`, components in `src/components/` (reusing existing ones first), data in `src/data/`, and specs in `tests/<feature>/`.

## SOLID, applied here

- **Single responsibility:** one component per UI piece, one spec file per area of behaviour, data separate from logic.
- **Open/closed:** add new cases as data (see `src/data/`) or new components, rather than editing working ones with special cases.
- **Liskov:** any `BaseComponent`/`BasePage` subclass must work wherever the base type is expected; do not override base behaviour with something narrower.
- **Interface segregation:** keep public members to what tests need. Internals are `private readonly`.
- **Dependency inversion:** tests get page objects and stubs through fixtures, not by constructing them.

## Code style

- TypeScript strict; no `any`, no `// @ts-ignore`. Types for data live next to the data.
- `readonly` fields, explicit return types on public methods, `as const` for fixed lists.
- Short JSDoc on every class and every non-obvious public member, explaining _why_ (for example why a locator is page-wide).
- Names describe behaviour: `addGroup`, `canGoToNextMonth`, `selectedStation`.
- No dead code, commented-out code or unused exports.
- Prettier and ESLint (`eslint-plugin-playwright`) are the source of truth for formatting and lint.

## Locators

In order of preference:

1. `getByTestId(...)`: the test id attribute is `amt-auto-test-id` (set in `playwright.config.ts`).
2. `getByRole(...)` with an accessible name.
3. `getByText(...)` or `getByLabel(...)`.
4. CSS only as a last resort, with a comment saying why (for example a library class like `.ngb-dp-month-name`).

Add `.filter({ visible: true })` where desktop and mobile render duplicate elements. Never use XPath, `nth()` without a comment, or fixed waits (`waitForTimeout`).

## Writing tests

- **Test names must say exactly what is checked. This is critical.** Read the name, then read the assertions: they must match. A name that promises more than the test checks (or something different) is a bug and must be fixed. If behaviour turns out to differ from what the name says, rename the test.
- **Cover every control.** Every control in scope gets a happy-path test plus edge cases, and so does every control inside it (for example the buttons inside an open date picker or panel). When a new control is found, add tests for it.
- **Probe the live site before writing a test.** Check the real behaviour first (a throwaway spec run on one device, deleted afterwards and never committed). Do not guess business rules: if the behaviour might be intentional, ask the owner which behaviour is correct before treating it as a defect. Until they decide, word the finding as "needs product confirmation".
- **Test limits in both directions.** For any limit, test reaching it, trying to go one past it, and coming back down from it (for example adding trips up to the maximum, then removing them until Add Trip returns).
- **Test mixed combinations, not just one type.** When a limit or rule applies to several kinds of input, test mixes of them as well as a single kind (for example 7 adults + 1 youth + 1 child, not only 9 adults). Put the combinations in `src/data/` and loop over them.
- **Only test features that exist.** Do not write tests or page-object code for controls the site does not have, and remove any that turn out not to exist. Ideas for missing features or a better user flow are welcome, but they go in the README (Known issues and findings, or Next steps) as suggestions, not as tests.
- **Fix flaky tests at the cause.** Find out why a test is flaky (timing, animation, shared state, browser differences) and fix that. Never hide it with `test.skip`, extra retries or longer timeouts alone. Report flaky tests separately from passes.
- **Arrange, act, assert**, with web-first assertions (`await expect(locator).toBeVisible()`), which retry on their own.
- **Data-driven tests** loop over typed arrays in `src/data/` (see `UNRECOGNIZED_STATION_TEXT`, `GROUPS_OVER_ONLINE_LIMIT`).
- **Tags:** `@smoke` (core happy paths), `@regression` (on every `describe`), `@edge` (limits and invalid input).
- **Each test is independent**: no shared state, no order dependence.
- **Assertions must be able to fail.** Avoid checks that pass whether or not the feature works (for example "element count is 0" for something that is never drawn).
- **Known defects: one rule.** Assert the _correct_ behaviour and wrap it in `test.fail(condition, 'Known issue: ...')` with the finding as the reason. Never write a test that asserts the buggy behaviour as if it were correct. If a defect only reproduces in some browsers, scope the condition to `browserName`. Add every known defect to the README's known-issues table.
- **Accessibility baseline** (`src/data/knownAccessibilityIssues.ts`) records each axe rule with its element count. Update it when the scan reports an issue fixed or reduced; never raise a count to make a test pass without recording why.

## Safety with the live site

- **Read-only.** Tests run against production amtrak.com. Never complete a booking, sign in, or go past the search request; use `SearchApi` to stub the search.
- **Never bypass or evade bot protection.** If the site blocks the run, stop and report it.
- Keep workers low (`WORKERS` in `.env`, default 1). **Never run two Playwright runs at once in the same folder**: they wipe each other's `test-results` and produce false failures.
- No real coupon codes, accounts or personal data in the repo. Secrets belong in `.env` (git-ignored); document new settings in `.env.example`.

## Commits and pull requests

- **Check the pull request before pushing.** Run `gh pr list --head <branch> --state all` first. If the branch's pull request is already merged or closed, open a new pull request for the new work (ask the owner first, unless they said "send it").
- Small, focused commits with an imperative subject (`Add ...`, `Fix ...`) and a short body explaining why.
- Before committing: duplicate check done (rule 1), `npm run check` clean, affected specs green on all devices, README updated.
- Pull request descriptions list what changed and how it was tested.
