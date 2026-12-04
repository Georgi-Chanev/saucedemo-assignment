# SauceDemo QA Assignment

Manual test design, exploratory testing and UI automation for https://www.saucedemo.com/

## Contents

| File / folder | Description |
|---|---|
| `ManualTestCases.feature` | Manual test cases in Gherkin (positive, negative, edge case) |
| `BugReport.md` | Reproducible bug found during exploratory testing |
| `screenshots/` | Evidence for the bug report |
| `tests/purchase.spec.js` | Playwright test for the purchase scenario |
| `pages/` | Page Object classes (Login, Inventory, Cart, Checkout) |
| `data/checkoutInfo.json` | Test data for the checkout form |
| `playwright.config.js` | Playwright configuration |

## Requirements

- Node.js (LTS)
- Git 

## How to run the automation

```bash
npm install
npx playwright install chromium
npx playwright test
```

Useful options:

```bash
npx playwright test --headed      # run with a visible browser
npx playwright show-report        # open the HTML report of the last run
```

## Automation design

- **Language and tool:** JavaScript with Playwright Test.
- **Page Object Model:** every page has its own class in `pages/`. The test contains only the scenario, not selectors.
- **Credentials are not hardcoded:** the username and password of the standard user are read from the login page at the start of the test, because they may change.
- **Prices are not hardcoded:** the highest and the lowest priced products are found at runtime from the product list. The test also checks that both prices are unique.
- **Test data** (checkout information) is kept in `data/checkoutInfo.json`.
- **Selectors** are based on `data-test` attributes.
- **Waiting:** the tests use Playwright auto-waiting and web-first assertions, with no fixed sleeps.
- **Steps:** the test is split into `test.step` blocks that match the 10 steps of the assignment, so the report shows exactly where a failure happens.
- **Evidence on failure:** screenshot and trace are saved automatically.

## Manual testing and bug report

- `ManualTestCases.feature` contains 1 positive purchase flow, negative scenarios (locked out user, invalid login, missing checkout data, checkout with an empty cart, direct access without login), 1 edge case (all products    added and removed) and a sorting scenario. These scenarios are for test design only and are not executed with Cucumber or SpecFlow.
- The scenario "Checkout is not allowed when the cart is empty" is tagged `@known-bug`. It describes the correct behaviour and the application currently fails it (see `BugReport.md`).
- `BugReport.md` describes the main bug: an order can be placed with an empty cart. Observations for the special users (`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`) are listed as additional notes.

## Not covered / ideas for further testing

- Cancel buttons and the browser "Back" button during checkout, including after a completed order.
- Special characters, spaces, digits and very long text in the checkout fields.
- Cart content after Logout and a new login.
- Product details page and adding a product from it.
- Reset App State and Generate PDF order (the PDF content was checked only in the bug report).
- The Dynamic Catalog pages (Lazy Load, Spinner, Slider).
- Cross-browser and mobile testing (the automation runs only in Chromium).