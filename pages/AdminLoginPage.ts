import { expect, type Locator, type Page } from "@playwright/test";

export class AdminLoginPage {
  private readonly username: Locator;
  private readonly password: Locator;
  private readonly loginButton: Locator;

  constructor(private readonly page: Page) {
    this.username = page.locator("input[name='username']");
    this.password = page.locator("input[name='password']");
    this.loginButton = page.locator("button[type='submit']");
  }

  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
    await expect(this.page).toHaveURL(/route=common\/dashboard/);
  }
}
