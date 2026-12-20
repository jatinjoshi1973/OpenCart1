import { expect, type Locator, type Page } from "@playwright/test";

type CustomerDetails = {
  firstName: string;
  lastName: string;
  email: string;
};

export class AdminCustomersPage {
  private readonly customersMenu: Locator;
  private readonly customersLink: Locator;
  private readonly emailFilter: Locator;
  private readonly filterButton: Locator;
  private readonly customerRows: Locator;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly statusSelect: Locator;

  constructor(private readonly page: Page) {
    this.customersMenu = page.locator("#menu-customer > a");
    this.customersLink = page.locator("#menu-customer a[href*='route=customer/customer']");
    this.emailFilter = page.locator("input[name='filter_email']");
    this.filterButton = page.locator("#button-filter");
    this.customerRows = page.locator("table tbody tr");
    this.firstNameInput = page.locator("input[name='firstname']");
    this.lastNameInput = page.locator("input[name='lastname']");
    this.emailInput = page.locator("input[name='email']");
    this.statusSelect = page.locator("input[name='status'][type='checkbox']");
  }

  async openCustomers(): Promise<void> {
    await this.customersMenu.click();
    await this.customersLink.first().click();
    await expect(this.page).toHaveURL(/route=customer\/customer/);
  }

  async searchByEmail(email: string): Promise<void> {
    await this.emailFilter.fill(email);
    await this.filterButton.click();
    await expect(this.customerRows).toHaveCount(1);
  }

  async openFirstCustomer(): Promise<void> {
    await this.customerRows
      .first()
      .locator("a[href*='route=customer/customer.form']")
      .click();
    await expect(this.page).toHaveURL(/route=customer\/customer\.form/);
  }

  async getCustomerDetails(): Promise<CustomerDetails> {
    return {
      firstName: await this.firstNameInput.inputValue(),
      lastName: await this.lastNameInput.inputValue(),
      email: await this.emailInput.inputValue(),
    };
  }

  async getStatus(): Promise<string> {
    return await this.statusSelect.inputValue();
  }
}
