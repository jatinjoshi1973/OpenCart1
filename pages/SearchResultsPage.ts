import { Locator, Page } from "@playwright/test";

export class SearchResultsPage {
  private readonly page: Page;
  private readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    // Locators
    this.heading = page.getByRole("heading", { name: "Search", exact: false }).first();
  }

  /**
   * Verifies that the search results page is displayed.
   * @returns Promise<boolean>
   */
  async isSearchResultsPageExists(): Promise<boolean> {
    try {
      await Promise.race([
        this.heading.waitFor({ state: "visible", timeout: 10000 }),
        this.page.waitForURL(/route=product\/search/, { timeout: 10000 }),
      ]);
    } catch {
      return false;
    }
    return true;
  }

  /**
   * Opens a matching product from the search results.
   * @param productName - Product name to select
   * @returns Promise<void>
   */
  async openProduct(productName: string): Promise<void> {
    await this.page
      .getByRole("heading", { level: 4 })
      .filter({ hasText: productName })
      .getByRole("link", { name: productName, exact: true })
      .first()
      .click();
  }
}
