import { Locator, Page } from "@playwright/test";

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly myAccountLink: Locator;
  private readonly registerLink: Locator;
  private readonly loginLink: Locator;
  private readonly logoutLink: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
 

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    
    this.myAccountLink = page
      .getByRole("button", { name: "My Account", exact: true })
      .or(page.getByRole("link", { name: "My Account", exact: true }))
      .first();
    this.registerLink = page.getByRole("link", { name: "Register", exact: true });
    this.loginLink = page.getByRole("link", { name: "Login", exact: true }).first();
    this.logoutLink = page.getByRole("link", { name: "Logout", exact: true }).first();
    this.searchInput = page.getByPlaceholder("Search");
    this.searchButton = page.getByRole("banner").getByRole("button").first();
  }

  /**
   * Opens the My Account menu.
   * @returns Promise<void>
   */

  async openMyAccount(): Promise<void> {
    await this.myAccountLink.click();
  }

  /**
   * Navigates to the registration page.
   * @returns Promise<void>
   */
  async clickRegister(): Promise<void> {
    await this.openMyAccount();
    await this.registerLink.click();
  }

  /**
   * Navigates to the login page.
   * @returns Promise<void>
   */
  async clickLogin(): Promise<void> {
    await this.openMyAccount();
    await this.loginLink.click();
  }

  /**
   * Searches for a product.
   * @param productName - Product name to search for
   * @returns Promise<void>
   */
  async searchProduct(productName: string): Promise<void> {
    await this.searchInput.fill(productName);
    await this.searchButton.click();
    await this.page.waitForLoadState("domcontentloaded");

    if (!this.page.url().includes("route=product/search")) {
      const searchUrl = new URL(
        `index.php?route=product/search&search=${encodeURIComponent(productName)}`,
        this.page.url(),
      );
      await this.page.goto(searchUrl.toString());
    }
  }

  /**
   * Logs out from the account menu.
   * @returns Promise<void>
   */
  async clickLogout(): Promise<void> {
    await this.openMyAccount();
    await this.logoutLink.click();
  }

  /**
   * Verifies whether the Login option is visible.
   * @returns Promise<boolean>
   */
  async isLoginOptionVisible(): Promise<boolean> {
    await this.openMyAccount();
    return await this.loginLink.isVisible();
  }
}
