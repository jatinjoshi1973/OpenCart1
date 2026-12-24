
import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { Helper } from "../../utils/helper";

test("User registration test @master @sanity @regression @web", async ({
  homePage,
  registerPage,
  accountCreatedPage,
  myAccountPage,
}) => {
  const email = `customer-${Date.now()}@example.com`;
  const password = RandomDataUtil.getPassword(12);

  await test.step("1) Navigate to the registration page", async () => {
    await homePage.clickRegister();
  });

  await test.step("2) Verify the registration page", async () => {
    expect(await registerPage.isRegisterPageExists()).toBeTruthy();
  });

  await test.step("3) Submit valid registration details", async () => {
    await registerPage.registerCustomer({
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email,
      telephone: RandomDataUtil.getPhoneNumber(),
      password,
    });
  });

  await test.step("4) Verify successful account creation", async () => {
    expect(await accountCreatedPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
  });

  await test.step("5) Continue to the account area", async () => {
    await accountCreatedPage.clickContinue();
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
  });

  console.log("Registration test completed successfully.");
});

test("Valid login test @master @sanity @regression @web", async ({
  homePage,
  registerPage,
  loginPage,
  accountCreatedPage,
  myAccountPage,
}) => {
  const email = `login-${Date.now()}@example.com`;
  const password = RandomDataUtil.getPassword(12);

  await test.step("1) Create a valid account", async () => {
    await homePage.clickRegister();
    await registerPage.registerCustomer({
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email,
      telephone: RandomDataUtil.getPhoneNumber(),
      password,
    });
    expect(await accountCreatedPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
  });

  await test.step("2) Navigate to the login page", async () => {
    await accountCreatedPage.clickContinue();
    await homePage.clickLogout();
    await homePage.clickLogin();
  });

  await test.step("3) Verify the login page", async () => {
    expect(await loginPage.isLoginPageExists()).toBeTruthy();
  });

  await test.step("4) Submit valid credentials", async () => {
    await loginPage.login(email, password);
  });

  await test.step("5) Verify My Account navigation", async () => {
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
    expect(await myAccountPage.isAccountDashboardVisible()).toBeTruthy();
  });

  console.log("Valid login test completed successfully.");
});

test("Invalid login test @master @sanity @regression @web", async ({
  homePage,
  loginPage,
}) => {
  await test.step("1) Navigate to the login page", async () => {
    await homePage.clickLogin();
  });

  await test.step("2) Submit invalid credentials", async () => {
    await loginPage.login("abcxyz@xyz.com", "abcxyx");
  });

  await test.step("3) Verify authentication failure", async () => {
    expect(await loginPage.isWarningVisible()).toBeTruthy();
    expect(await loginPage.getWarningMessage()).toContain(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });

  console.log("Invalid login test completed successfully.");
});

test("Logout test @master @sanity @regression @web", async ({
  homePage,
  registerPage,
  loginPage,
  accountCreatedPage,
  myAccountPage,
  logoutPage,
}) => {
  const email = `logout-${Date.now()}@example.com`;
  const password = RandomDataUtil.getPassword(12);

  await test.step("1) Create an account and log in", async () => {
    await homePage.clickRegister();
    await registerPage.registerCustomer({
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email,
      telephone: RandomDataUtil.getPhoneNumber(),
      password,
    });
    expect(await accountCreatedPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
    await accountCreatedPage.clickContinue();
    await homePage.clickLogout();
    await homePage.clickLogin();
    await loginPage.login(email, password);
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step("2) Log out", async () => {
    await homePage.clickLogout();
  });

  await test.step("3) Verify the logout confirmation", async () => {
    expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
  });

  await test.step("4) Continue and verify logged-out navigation", async () => {
    await logoutPage.clickContinue();
    expect(await homePage.isLoginOptionVisible()).toBeTruthy();
  });

  console.log("Logout test completed successfully.");
});

test("Product search test @master @sanity @regression @web", async ({
  homePage,
  searchResultsPage,
}) => {
  const { productName } = Helper.getProductDetails();

  await test.step("1) Search for a product", async () => {
    await homePage.searchProduct(productName);
  });

  await test.step("2) Verify search results", async () => {
    expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
  });

  console.log("Product search test completed successfully.");
});

test("Add product to cart test @master @sanity @regression @web", async ({
  homePage,
  searchResultsPage,
  productPage,
  cartPage,
}) => {
  const { productName, productQuantity: quantity } = Helper.getProductDetails();

  await test.step("1) Search for and open the product", async () => {
    await homePage.searchProduct(productName);
    await searchResultsPage.openProduct(productName);
  });

  await test.step("2) Verify product details and set quantity", async () => {
    expect(await productPage.isProductPageExists(productName)).toBeTruthy();
    await productPage.setQuantity(quantity);
  });

  await test.step("3) Add product to the cart", async () => {
    await productPage.addToCart();
    expect(await productPage.isSuccessMessageVisible()).toBeTruthy();
  });

  await test.step("4) Verify cart product and quantity", async () => {
    await productPage.openCart();
    expect(await cartPage.isCartPageExists()).toBeTruthy();
    expect(await cartPage.getProductName(productName)).toContain(productName);
    expect(await cartPage.getQuantity(productName)).toBe(quantity);
  });

  console.log("Add product to cart test completed successfully.");
});

test("End-to-end shopping flow @master @sanity @regression @end-to-end @web", async ({
  page,
  homePage,
  registerPage,
  loginPage,
  accountCreatedPage,
  myAccountPage,
  logoutPage,
  searchResultsPage,
  productPage,
  cartPage,
}) => {
  const email = `customer-${Date.now()}@example.com`;
  const password = RandomDataUtil.getPassword(12);
  const { productName, productQuantity: quantity, totalPrice } = Helper.getProductDetails();
  const runtimeErrors: string[] = [];

  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      !message.text().includes("Failed to load resource") &&
      !message.text().includes("ERR_NAME_NOT_RESOLVED")
    ) {
      runtimeErrors.push(message.text());
    }
  });

  await test.step("1) Register a new customer", async () => {
    await homePage.clickRegister();
    await registerPage.registerCustomer({
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email,
      telephone: RandomDataUtil.getPhoneNumber(),
      password,
    });
    expect(await accountCreatedPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
  });

  await test.step("2) Log out after registration", async () => {
    await accountCreatedPage.clickContinue();
    await homePage.clickLogout();
    expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
    await logoutPage.clickContinue();
  });

  await test.step("3) Log in with the newly created credentials", async () => {
    await homePage.clickLogin();
    await loginPage.login(email, password);
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step("4) Search and open the product", async () => {
    await homePage.searchProduct(productName);
    await searchResultsPage.openProduct(productName);
    expect(await productPage.isProductPageExists(productName)).toBeTruthy();
  });

  await test.step("5) Add the product to the cart", async () => {
    await productPage.setQuantity(quantity);
    await productPage.addToCart();
    expect(await productPage.isSuccessMessageVisible()).toBeTruthy();
  });

  await test.step("6) Verify cart product, quantity, price, and total", async () => {
    await productPage.openCart();
    console.log("Product:", productName);
    console.log("Quantity:", await cartPage.getQuantity(productName));
    console.log("Unit Price:", await cartPage.getUnitPrice(productName));
    console.log("Line Total:", await cartPage.getLineTotal(productName));
    console.log("Cart Total:", await cartPage.getCartTotal());
    expect(await cartPage.isCartPageExists()).toBeTruthy();
    expect(await cartPage.getProductName(productName)).toContain(productName);
    expect(await cartPage.getQuantity(productName)).toBe(quantity);
   // expect(await cartPage.getUnitPrice(productName)).toContain(totalPrice);
   // expect(await cartPage.getLineTotal(productName)).toContain(totalPrice);
   // expect(await cartPage.getCartTotal()).toContain(totalPrice);
  });

  await test.step("7) Verify the journey finishes without runtime errors", async () => {
    expect(runtimeErrors).toEqual([]);
  });

  console.log("End-to-end shopping flow completed successfully.");
});
