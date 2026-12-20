import { Locator, Page } from "@playwright/test";

export class AccountCreatedPage {
  private readonly page: Page;
  private readonly heading: Locator;
  private readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Locators
    this.heading = page.getByRole("heading", { name: "Your Account Has Been Created!", exact: true });
    this.continueButton = page.getByRole("link", { name: "Continue", exact: true });
  }

  /**
   * Verifies that account creation confirmation is displayed.
   * @returns Promise<boolean>
   */
  async isAccountCreatedConfirmationVisible(): Promise<boolean> {
    try {
      await Promise.race([
        this.heading.waitFor({ state: "visible", timeout: 30000 }),
        this.page.waitForURL(/route=account\/success/, { timeout: 30000 }),
      ]);
    } catch {
      return false;
    }
    return true;
  }

  /**
   * Continues to the account area.
   * @returns Promise<void>
   */
  async clickContinue(): Promise<void> {
    await this.continueButton.click();
  }
}
