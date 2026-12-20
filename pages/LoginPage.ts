import { Locator, Page } from "@playwright/test";

export class LoginPage {
  private readonly page: Page;
  private readonly email: Locator;
  private readonly password: Locator;
  private readonly loginButton: Locator;
  private readonly heading: Locator;
  private readonly warning: Locator;

  constructor(page: Page) {
    this.page = page;

    // Locators
    this.email = page.getByLabel("E-Mail Address");
    this.password = page.getByLabel("Password");
    this.loginButton = page.getByRole("button", { name: "Login", exact: true });
    this.heading = page.getByRole("heading", { name: "Returning Customer", exact: true });
    this.warning = page.locator(".alert-danger");
  }

  /**
   * Verifies that the login page is displayed.
   * @returns Promise<boolean>
   */
  async isLoginPageExists(): Promise<boolean> {
    return await this.heading.isVisible();
  }

  /**
   * Logs in with the supplied credentials.
   * @param email - Customer email
   * @param password - Customer password
   * @returns Promise<void>
   */
  async login(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  /**
   * Reads the login warning message.
   * @returns Promise<string>
   */
  async getWarningMessage(): Promise<string> {
    return await this.warning.innerText();
  }

  /**
   * Verifies that the login warning is displayed.
   * @returns Promise<boolean>
   */
  async isWarningVisible(): Promise<boolean> {
    await this.warning.waitFor({ state: "visible", timeout: 10000 });
    return await this.warning.isVisible();
  }
}
