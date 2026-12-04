const { expect } = require('@playwright/test');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.credentialsBox = page
      .locator('[data-test="login-credentials"], #login_credentials')
      .first();
    this.passwordBox = page
      .locator('[data-test="login-password"], .login_password')
      .first();
  }

  async open() {
    await this.page.goto('/');
    await expect(this.loginButton).toBeVisible();
  }

  // The credentials may change, so they are read from the login page itself.
  async getStandardUserCredentials() {
    const usernamesText = await this.credentialsBox.innerText();
    const passwordText = await this.passwordBox.innerText();

    const toLines = (text) =>
      text.split('\n').map((line) => line.trim()).filter(Boolean);

    const username = toLines(usernamesText).find((line) =>
      line.toLowerCase().includes('standard')
    );
    const password = toLines(passwordText)
      .filter((line) => !line.endsWith(':'))
      .pop();

    if (!username || !password) {
      throw new Error(
        `Could not read credentials. Usernames: "${usernamesText}", password: "${passwordText}"`
      );
    }
    return { username, password };
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

module.exports = { LoginPage };