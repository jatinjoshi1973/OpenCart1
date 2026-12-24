import { Locator, Page } from "@playwright/test";

export class MyAccountPage {
  private readonly page: Page;
  private readonly heading: Locator;
  private readonly accountOptions: Locator;

  constructor(page: Page) {
    this.page = page;

    // Locators
    this.heading = page.locator("#content").getByRole("heading", {
        name: "My Account",
        exact: true
    });

    this.accountOptions = page.locator("#content").getByText(
        "Edit your account information"
    );
}

  /**
   * Verifies that the My Account page is displayed.
   * @returns Promise<boolean>
   */
  async isMyAccountPageExists(): Promise<boolean> {
    try {
      await Promise.race([
        this.heading.waitFor({ state: "visible", timeout: 10000 }),
        this.page.waitForURL(/route=account\/account/, { timeout: 10000 }),
      ]);
    } catch {
      return false;
    }
    return true;
  }

  /**
   * Verifies that account dashboard navigation is visible.
   * @returns Promise<boolean>
   */
  async isAccountDashboardVisible(): Promise<boolean> {
    if (await this.heading.isVisible()) {
      return true;
    }
    if (await this.accountOptions.isVisible()) {
      return true;
    }
    return this.page.url().includes("route=account/account");
  }
}
