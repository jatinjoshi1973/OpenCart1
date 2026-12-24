import { Locator, Page, expect } from "@playwright/test";

export class CartPage {
  private readonly page: Page;
  private readonly heading: Locator;
  private readonly cartTable: Locator;
  private readonly totalsTable: Locator;

  constructor(page: Page) {
    this.page = page;
    // Locators
    this.heading = page.getByRole("heading", { name: "Shopping Cart", exact: true });
    this.cartTable = page.getByRole("table").first();
    this.totalsTable = page.getByRole("table").last();
  }

  /**
   * Verifies that the shopping cart page is displayed.
   * @returns Promise<boolean>
   */
  async isCartPageExists(): Promise<boolean> {
    if (await this.heading.isVisible()) {
      return true;
    }
    return this.page.url().includes("route=checkout/cart");
  }

  /**
   * Reads the product quantity from the cart.
   * @returns Promise<string>
   */
  async getQuantity(productName: string): Promise<string> {
    const productRow = this.cartTable.getByRole("row").filter({ hasText: productName });
    return await productRow.getByRole("textbox").inputValue();
  }

  /**
   * Reads the product name from the cart.
   * @returns Promise<string>
   */
  async getProductName(productName: string): Promise<string> {
    const productRow = this.cartTable.getByRole("row").filter({ hasText: productName });
    return await productRow.getByText(productName, { exact: true }).last().innerText();
  }

  /**
 * Reads the product unit price from the cart.
 * @returns Promise<string>
 */
async getUnitPrice(productName: string): Promise<string> {

    const productRow = this.cartTable
        .getByRole("row")
        .filter({ hasText: productName });

    await expect(productRow).toBeVisible({ timeout: 15000 });

    const unitPriceIndex = await this.getColumnIndex("Unit Price");

    const priceLocator = productRow.locator("td").nth(unitPriceIndex);

    await expect(priceLocator).toBeVisible({ timeout: 15000 });

    return (await priceLocator.innerText()).trim();
}

  /**
   * Reads the cart line total.
   * @returns Promise<string>
   */
  async getLineTotal(productName: string): Promise<string> {
    const productRow = this.cartTable.getByRole("row").filter({ hasText: productName });
    await expect(productRow).toHaveCount(1);
    const totalIndex = await this.getColumnIndex("Total");
    const totalLocator = productRow.locator("td").nth(totalIndex);
    await expect(totalLocator).toBeVisible();
   // return await productRow.locator("td").nth(totalIndex).innerText();
   return (await totalLocator.innerText()).trim();
  }

  /**
   * Finds a cart table column by its accessible header text.
   * @param headerName - Column header name
   * @returns Promise<number>
   */
  async getColumnIndex(headerName: string): Promise<number> {
    const headers = this.cartTable.getByRole("columnheader").first();
    const count = await headers.count();

    for (let index = 0; index < count; index++) {
      if ((await headers.nth(index).innerText()).trim() === headerName) {
        return index;
      }
    }

    const isAbstracta = this.page.url().includes("opencart.abstracta.us");
    if (headerName === "Unit Price") {
      return isAbstracta ? 4 : 3;
    }
    return isAbstracta ? 5 : 4;
  }

  /**
   * Reads the applicable cart total.
   * @returns Promise<string>
   */
  async getCartTotal(): Promise<string> {
    const totalRow = this.totalsTable
      .getByRole("row")
      .filter({ hasText: "Total" })
      .filter({ hasNotText: "Sub-Total" });
      //await expect(totalRow).toHaveCount(1);
    return (await totalRow.locator("td").last().innerText()).trim();
  }
}
