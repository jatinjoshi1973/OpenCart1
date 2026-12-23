import { Locator, Page } from "@playwright/test";

export class ProductPage {
  private readonly page: Page;
  private readonly heading: Locator;
  private readonly quantity: Locator;
  private readonly addToCartButton: Locator;
  private readonly successAlert: Locator;
  private readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Locators
    this.heading = page.getByRole("heading", { level: 1 });
    this.quantity = page.locator("#input-quantity");
    this.addToCartButton = page.getByRole("button", { name: "Add to Cart", exact: true });
    this.successAlert = page.locator(".alert-success");
    this.cartLink = page.locator("#cart");
  }

  /**
   * Verifies that the product details page is displayed.
   * @param productName - Expected product name
   * @returns Promise<boolean>
   */
  async isProductPageExists(productName: string): Promise<boolean> {
    try {
      await this.heading.filter({ hasText: productName }).waitFor({
        state: "visible",
        timeout: 10000,
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Sets the product quantity.
   * @param quantity - Quantity to enter
   * @returns Promise<void>
   */
  async setQuantity(quantity: string): Promise<void> {
    await this.quantity.fill(quantity);
  }

  /**
   * Adds the product to the cart.
   * @returns Promise<void>
   */
  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  /**
   * Verifies that the product-added confirmation is visible.
   * @returns Promise<boolean>
   */
  async isSuccessMessageVisible(): Promise<boolean> {
    await this.successAlert.waitFor({ state: "visible", timeout: 10000 });
    return await this.successAlert.isVisible();
  }

  /**
   * Opens the shopping cart.
   * @returns Promise<void>
   */
  async openCart(): Promise<void> {
    const cartUrl = new URL("index.php?route=checkout/cart", this.page.url());
    await this.page.goto(cartUrl.toString());
  }
}
