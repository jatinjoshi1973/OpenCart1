import { Locator, Page, expect } from "@playwright/test";

export class RegisterPage {
  private readonly firstName: Locator;
  private readonly lastName: Locator;
  private readonly email: Locator;
  private readonly telephone: Locator;
  private readonly password: Locator;
  private readonly confirmPassword: Locator;
  private readonly privacyPolicy: Locator;
  private readonly continueButton: Locator;
  private readonly heading: Locator;

  constructor(page: Page) {
    // Locators
    this.firstName = page.getByLabel("First Name");
    this.lastName = page.getByLabel("Last Name");
    this.email = page.getByLabel("E-Mail");
    this.telephone = page.getByLabel("Telephone");
    this.password = page.getByLabel("Password", { exact: true });
    this.confirmPassword = page.getByLabel("Password Confirm");
    this.privacyPolicy = page.locator("input[name='agree']");
    this.continueButton = page.getByRole("button", { name: "Continue", exact: true });
    this.heading = page.getByRole("heading", { name: "Register Account", exact: true });
  }

  /**
 * Verifies that the registration page is displayed.
 * @returns Promise<boolean>
 */
async isRegisterPageExists(): Promise<boolean> {
    try {
        await this.heading.waitFor({
            state: 'visible',
            timeout: 15000
        });

        return true;
    } catch (error) {
        return false;
    }
}

  /**
   * Registers a new customer.
   * @param customer - Customer registration details
   * @returns Promise<void>
   */
  async registerCustomer(customer: {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
  }): Promise<void> {
    await this.firstName.fill(customer.firstName);
    await this.lastName.fill(customer.lastName);
    await this.email.fill(customer.email);
    if (await this.telephone.isVisible()) {
      await this.telephone.fill(customer.telephone);
    }
    await this.password.fill(customer.password);
    if (await this.confirmPassword.isVisible()) {
      await this.confirmPassword.fill(customer.password);
    }
    await this.privacyPolicy.check();
    await this.continueButton.click();
  }
}
