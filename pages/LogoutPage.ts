import { Locator, Page } from "@playwright/test";

export class LogoutPage {
  private readonly page: Page;
  private readonly heading: Locator;
  private readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Locators
    this.heading = page
      .getByRole("heading", { name: "Account Logout", exact: true })
      .or(page.getByRole("heading", { name: "Account", exact: true }));
    this.continueButton = page.getByRole("link", { name: "Continue", exact: true });
  }

  /**
   * Verifies that the logout confirmation page is displayed.
   * @returns Promise<boolean>
   */
  async isLogoutPageExists(): Promise<boolean> {
    if (await this.heading.isVisible()) {
      return this.page.url().includes("route=account/logout") ||
        await this.page.getByText("You have been logged off").isVisible();
    }
    return false;
  }

  /**
   * Continues to the homepage after logout.
   * @returns Promise<void>
   */
  async clickContinue(): Promise<void> {
    await this.continueButton.click();
  }
}
