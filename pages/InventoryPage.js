const { expect } = require('@playwright/test');

class InventoryPage {
  constructor(page) {
    this.page = page;
    this.items = page.locator('[data-test="inventory-item"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
  }

  itemByName(name) {
    return this.items.filter({
      has: this.page.locator('[data-test="inventory-item-name"]', { hasText: name }),
    });
  }

  async waitUntilLoaded() {
    await expect(this.page.getByText('Products', { exact: true })).toBeVisible();
    await expect(this.items.first()).toBeVisible();
  }

  async getProducts() {
    const count = await this.items.count();
    const products = [];
    for (let i = 0; i < count; i++) {
      const item = this.items.nth(i);
      const name = (
        await item.locator('[data-test="inventory-item-name"]').innerText()
      ).trim();
      const priceText = await item
        .locator('[data-test="inventory-item-price"]')
        .innerText();
      products.push({ name, price: parseFloat(priceText.replace('$', '')) });
    }
    return products;
  }

  async getProductNames() {
    const names = await this.page
      .locator('[data-test="inventory-item-name"]')
      .allInnerTexts();
    return names.map((n) => n.trim());
  }

  async addToCart(name) {
    await this.itemByName(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async sortBy(optionLabel) {
    await this.sortDropdown.selectOption({ label: optionLabel });
  }

  async getCartBadgeCount() {
    if (await this.cartBadge.isVisible()) {
      return parseInt(await this.cartBadge.innerText(), 10);
    }
    return 0;
  }

  async openCart() {
    await this.cartLink.click();
    await expect(this.page.getByText('Your Cart', { exact: true })).toBeVisible();
  }

  async logout() {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
}

module.exports = { InventoryPage };