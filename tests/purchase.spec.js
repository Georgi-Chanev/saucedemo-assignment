const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const checkoutInfo = require('../data/checkoutInfo.json');

test('Standard user completes a purchase with highest/lowest priced products', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventory = new InventoryPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);

  let credentials;
  let products;
  let highest;
  let lowest;
  let lastProductName;

  await test.step('1. Read the standard user credentials from the login page', async () => {
    await loginPage.open();
    credentials = await loginPage.getStandardUserCredentials();
  });

  await test.step('2. Log in with the standard user', async () => {
    await loginPage.login(credentials.username, credentials.password);
    await inventory.waitUntilLoaded();
  });

  await test.step('3. Add the highest and the lowest priced products', async () => {
    products = await inventory.getProducts();
    const byPrice = [...products].sort((a, b) => a.price - b.price);
    lowest = byPrice[0];
    highest = byPrice[byPrice.length - 1];

    // Guard: the test needs a unique highest and lowest price
    expect(products.filter((p) => p.price === highest.price)).toHaveLength(1);
    expect(products.filter((p) => p.price === lowest.price)).toHaveLength(1);

    await inventory.addToCart(highest.name);
    await inventory.addToCart(lowest.name);
    expect(await inventory.getCartBadgeCount()).toBe(2);
  });

  await test.step('4. Remove the highest priced item and verify the cart', async () => {
    await inventory.openCart();
    expect((await cart.getItemNames()).sort()).toEqual([highest.name, lowest.name].sort());

    await cart.removeItem(highest.name);
    expect(await cart.getItemNames()).toEqual([lowest.name]);
    await cart.continueShopping();
    await inventory.waitUntilLoaded();
    expect(await inventory.getCartBadgeCount()).toBe(1);
  });

  await test.step('5. Sort by Name (A to Z) and add the last product', async () => {
    await inventory.sortBy('Name (A to Z)');
    const names = await inventory.getProductNames();
    expect(names).toEqual([...names].sort());

    lastProductName = names[names.length - 1];
    await inventory.addToCart(lastProductName);
    expect(await inventory.getCartBadgeCount()).toBe(2);
  });

  await test.step('6. Go to checkout', async () => {
    await inventory.openCart();
    expect((await cart.getItemNames()).sort()).toEqual([lowest.name, lastProductName].sort());
    await cart.checkout();
    await checkout.fillInformation(checkoutInfo);
  });

  await test.step('7. Finish the order (item total matches the chosen products)', async () => {
    const lastProduct = products.find((p) => p.name === lastProductName);
    const expectedTotal = (lowest.price + lastProduct.price).toFixed(2);
    await expect(checkout.itemTotalLabel).toContainText(`$${expectedTotal}`);
    await checkout.finish();
  });

  await test.step('8. Verify that the order is placed', async () => {
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
  });

  await test.step('9. Verify that the cart is empty', async () => {
    expect(await inventory.getCartBadgeCount()).toBe(0);
    await inventory.openCart();
    expect(await cart.getItemNames()).toEqual([]);
  });

  await test.step('10. Log out', async () => {
    await inventory.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});