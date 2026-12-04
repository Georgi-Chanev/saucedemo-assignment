class CartPage {
  constructor(page) {
    this.page = page;
    this.items = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  async getItemNames() {
    const names = await this.itemNames.allInnerTexts();
    return names.map((n) => n.trim());
  }

  async removeItem(name) {
    await this.items
      .filter({
        has: this.page.locator('[data-test="inventory-item-name"]', { hasText: name }),
      })
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}

module.exports = { CartPage };