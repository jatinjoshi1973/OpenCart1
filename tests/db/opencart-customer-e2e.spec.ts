import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { executeQuery } from "../../utils/dbClient";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

type CustomerRow = RowDataPacket & {
  firstname: string;
  lastname: string;
  email: string;
  status: number;
  date_added: Date | string;
};

test("New customer is consistent across UI, admin, and MySQL @master @database @e2e", async ({
  page,
  homePage,
  registerPage,
  accountCreatedPage,
  adminLoginPage,
  adminCustomersPage,
}) => {
  const customer = {
    firstName: RandomDataUtil.getFirstName(),
    lastName: RandomDataUtil.getLastName(),
    email: `db-${Date.now()}-${RandomDataUtil.getUsername()}@example.com`.toLowerCase(),
    telephone: RandomDataUtil.getPhoneNumber(),
    password: RandomDataUtil.getPassword(12),
  };

  try {
    await test.step("Register a unique customer through the frontend", async () => {
      await page.goto(process.env.LOCAL_WEB_APP_URL || "http://localhost/opencart/");
      await homePage.clickRegister();
      expect(
        await registerPage.isRegisterPageExists(),
        "The customer registration page should be displayed.",
      ).toBe(true);

      await registerPage.registerCustomer(customer);

      expect(
        await accountCreatedPage.isAccountCreatedConfirmationVisible(),
        "The frontend should show the account-created confirmation.",
      ).toBe(true);
    });

    await test.step("Validate the customer in the OpenCart admin portal", async () => {
      await page.goto(
        process.env.ADMIN_URL || "http://localhost/opencart/admin/index.php",
      );
      await expect(
        page.getByText("Not Found", { exact: true }),
        "The configured OpenCart admin entry point should exist.",
      ).toHaveCount(0);
      await adminLoginPage.login(
        process.env.ADMIN_USERNAME || "jatin",
        process.env.ADMIN_PASSWORD || "jatin",
      );
      await adminCustomersPage.openCustomers();
      await adminCustomersPage.searchByEmail(customer.email);
      await adminCustomersPage.openFirstCustomer();

      const adminCustomer = await adminCustomersPage.getCustomerDetails();
      expect(adminCustomer.firstName, "The admin first name should match registration.")
        .toBe(customer.firstName);
      expect(adminCustomer.lastName, "The admin last name should match registration.")
        .toBe(customer.lastName);
      expect(adminCustomer.email, "The admin email should match registration.")
        .toBe(customer.email);
      expect(
        await adminCustomersPage.getStatus(),
        "The registered customer should be enabled in admin.",
      ).toBe("1");
    });

    await test.step("Validate the customer in MySQL", async () => {
      const [rows] = await executeQuery<CustomerRow[]>(
        `SELECT firstname, lastname, email, status, date_added
         FROM oc_customer
         WHERE email = ?`,
        [customer.email],
      );

      expect(rows, "Exactly one customer row should match the registered email.")
        .toHaveLength(1);

      const databaseCustomer = rows[0];
      expect(databaseCustomer.firstname, "The database first name should match registration.")
        .toBe(customer.firstName);
      expect(databaseCustomer.lastname, "The database last name should match registration.")
        .toBe(customer.lastName);
      expect(databaseCustomer.email, "The database email should match registration.")
        .toBe(customer.email);
      expect(databaseCustomer.status, "The database customer status should be enabled.")
        .toBe(1);
      expect(databaseCustomer.date_added, "The database registration date should exist.")
        .toBeTruthy();
    });
  } finally {
    await executeQuery<ResultSetHeader>(
      "DELETE FROM oc_customer WHERE email = ?",
      [customer.email],
    );
  }
});
