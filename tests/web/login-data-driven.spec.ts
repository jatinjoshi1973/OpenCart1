import { test, expect } from "../../fixtures/pageFixtures";
import { DataProvider } from "../../utils/DataReader";

const loginData = DataProvider.readJson("testdata/opencart_logindata.json") as Array<{
  testName: string;
  email: string;
  password: string;
  expected: string;
}>;

for (const [index, row] of loginData.entries()) {
  test(`${row.testName} - row ${index + 1} @master @regression @datadriven @web`, async ({
    homePage,
    loginPage,
    myAccountPage,
  }) => {
    await test.step("1) Open the login page", async () => {
      await homePage.clickLogin();
      expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step("2) Submit the external data credentials", async () => {
      await loginPage.login(row.email.trim(), row.password.trim());
    });

    await test.step("3) Validate the expected login result", async () => {
      if (row.expected === "success") {
        expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
      } else if (row.email.trim() === "" || row.password.trim() === "") {
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
      } else {
        expect(await loginPage.isWarningVisible()).toBeTruthy();
        expect(await loginPage.getWarningMessage()).toContain(
          "Warning: No match for E-Mail Address and/or Password.",
        );
      }
    });

    console.log(`Data-driven login row ${index + 1} completed successfully.`);
  });
}
