# Bug Report

## Title
Order can be placed with an empty cart (Checkout and Finish are not blocked, $0.00 order is created)

## Environment
- Application: https://www.saucedemo.com/
- Browser: Google Chrome 158.0.8127.89 (Official Build) (64-bit)
- OS: Windows 11 
- User: standard_user
- Date found: 2026-12-04

## Preconditions
- The user is logged out and the app state is reset (cart is empty, no badge on the cart icon).

## Steps to Reproduce
1. Open https://www.saucedemo.com/
2. Log in with username `standard_user` and password `secret_sauce`.
3. Do NOT add any product to the cart.
4. Click the cart icon in the top right corner.
5. Click "Checkout".
6. Enter First Name `John`, Last Name `Doe`, Postal Code `1000` and click "Continue".
7. On the "Checkout: Overview" page click "Finish".
8. On the "Checkout: Complete!" page click "Generate PDF order".

## Expected Result
The user cannot start or complete checkout with an empty cart. For example, the "Checkout" button is disabled, or the user is shown a message such as "Your cart is empty" and stays on the cart page.

## Actual Result
- The "Checkout" button works with an empty cart and the user is taken to the Checkout Information page.
- The "Checkout: Overview" page shows no items, "Item total: $0", "Tax: $0.00", "Total: $0.00".
- The "Finish" button is active and the order is completed.
- The generated PDF receipt contains the customer data (John Doe, 1000), no items, and Total $0.00.

## Reproducibility
Always (reproduced 2 out of 2 attempts)

## Severity: Medium
Rationale: The application does not crash, but missing validation in the core purchase flow allows empty, meaningless orders ($0.00) to be created. In a real shop this would pollute order data, trigger fulfilment/notification processes for nothing and could be abused.

## Priority: Medium
Rationale: The fix is small (disable the Checkout button or add a validation when the cart is empty) and should be done in the next planned release. It is not a blocker, because there is no financial loss and the normal purchase flow works.

## Attachments
- `screenshots/empty-cart-overview.png` - Checkout Overview with no items and Total $0.00
- `screenshots/empty-cart-pdf-receipt.png` - generated PDF receipt with no items and Total $0.00

## Additional Observations (not part of this bug)
All special users were checked with the password `secret_sauce`. The issues below are most likely intentional for these test users.

### problem_user
- All products show the same dog image.
- Only 3 products (Backpack, Bike Light, Bolt T-Shirt) can be added to the cart from the Products page. The other "Add to cart" buttons do nothing.
- "Remove" on the Products page does not work for some products, but works from the cart page.
- Typing in "Last Name" on the Checkout Information page changes the "First Name" field and leaves only one letter there.
- The "About" link in the side menu opens a "Page Not Found" page (with `standard_user` it correctly opens the Sauce Labs website).

### performance_glitch_user
- Login takes about 7 seconds.
- Delays were also noticed during checkout and some other actions.

### error_user
- Only 3 products (Backpack, Bike Light, Onesie) can be added to the cart from the Products page. The other "Add to cart" buttons do nothing.
- "Remove" on the Products page does not work, but works from the cart page.
- The "Last Name" field does not accept text, yet "Continue" proceeds to the Overview page without an error.
- The "Finish" button on the Overview page does not work, so the order cannot be completed.

### visual_user
- Product prices on the Products page differ from the prices on the product details page and in the cart (for example "Sauce Labs Bolt T-Shirt" is shown as $98.44 in the list and $15.99 on its details page).
- Prices on the Products page change on every page load or navigation. The price shown to the customer is not stable and never matches the real price.
- The cart icon is misplaced and the "Checkout" button on the cart page overlaps the header.
- Some product titles and the "Add to cart" button of "Test.allTheThings() T-Shirt (Red)" are misaligned.

### locked_out_user
- Login is rejected with "Epic sadface: Sorry, this user has been locked out." This is the expected behaviour.