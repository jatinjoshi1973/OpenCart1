import { test, expect } from "@playwright/test";
import { Routes } from "../../api/endpoints/routes";
import {
  buildApiUrl,
  expectAscendingIds,
  expectDescendingIds,
  expectStatus,
  getRequiredEnvironmentValue,
  getRequiredNumberEnvironmentValue,
  parseJson,
} from "../../api/utils/apiTestUtils";
import apiData from "../../testdata/fakestore-api.json";

type Cart = {
  id: number;
  userId: number;
  date: string;
  products: Array<{
    productId: number;
    quantity: number;
  }>;
};

test("Get all carts returns a non-empty array @master @api @carts", async ({ request }) => {
  const response = await request.get(buildApiUrl(Routes.GET_ALL_CARTS, {}));
  expectStatus(response, 200, "Getting all carts should return HTTP 200.");

  const carts = await parseJson<Cart[]>(response);
  expect(Array.isArray(carts), "The carts response should be an array.").toBe(true);
  expect(carts.length, "The carts response should not be empty.").toBeGreaterThan(0);
});

test("Get cart by ID returns the requested cart @master @api @carts", async ({ request }) => {
  const cartId = getRequiredNumberEnvironmentValue("CART_ID");
  const response = await request.get(buildApiUrl(Routes.GET_CART_BY_ID, { id: cartId }));

  expectStatus(response, 200, "Getting a cart by ID should return HTTP 200.");

  const cart = await parseJson<Cart>(response);
  expect(cart.id, "The returned cart ID should match the requested ID.").toBe(cartId);
});

test("Get carts by date range returns carts within the requested range @master @api @carts", async ({ request }) => {
  const startDate = getRequiredEnvironmentValue("START_DATE");
  const endDate = getRequiredEnvironmentValue("END_DATE");
  const response = await request.get(
    buildApiUrl(Routes.GET_CARTS_BY_DATE_RANGE, {
      startdate: startDate,
      enddate: endDate,
    }),
  );

  expectStatus(response, 200, "Getting carts by date range should return HTTP 200.");

  const carts = await parseJson<Cart[]>(response);
  expect(Array.isArray(carts), "The date-range response should be an array.").toBe(true);
  expect(carts.length, "The date-range response should contain matching carts.")
    .toBeGreaterThan(0);

  const startTimestamp = Date.parse(`${startDate}T00:00:00Z`);
  const endTimestamp = Date.parse(`${endDate}T23:59:59Z`);
  carts.forEach((cart) => {
    const cartTimestamp = Date.parse(cart.date);
    expect(
      cartTimestamp >= startTimestamp && cartTimestamp <= endTimestamp,
      `Cart ${cart.id} date ${cart.date} should fall within ${startDate} and ${endDate}.`,
    ).toBe(true);
  });
});

test("Get user cart returns carts for the requested user @master @api @carts", async ({ request }) => {
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const response = await request.get(
    buildApiUrl(Routes.GET_USER_CART, { userId }),
  );

  expectStatus(response, 200, "Getting a user's carts should return HTTP 200.");

  const carts = await parseJson<Cart[]>(response);
  expect(Array.isArray(carts), "The user carts response should be an array.").toBe(true);
  expect(carts.length, "The user carts response should contain at least one cart.")
    .toBeGreaterThan(0);
  carts.forEach((cart) =>
    expect(cart.userId, "Every returned cart should belong to the requested user.")
      .toBe(userId),
  );
});

test("Get carts with limit returns the requested count @master @api @carts", async ({ request }) => {
  const limit = getRequiredNumberEnvironmentValue("LIMIT");
  const response = await request.get(
    buildApiUrl(Routes.GET_CARTS_WITH_LIMIT, { limit }),
  );

  expectStatus(response, 200, "Getting limited carts should return HTTP 200.");

  const carts = await parseJson<Cart[]>(response);
  expect(Array.isArray(carts), "The limited carts response should be an array.").toBe(true);
  expect(carts.length, "The returned cart count should match the requested limit.")
    .toBe(limit);
});

test("Sort carts in ascending order @master @api @carts", async ({ request }) => {
  const response = await request.get(
    buildApiUrl(Routes.GET_CARTS_SORTED, { order: "asc" }),
  );

  expectStatus(response, 200, "Getting ascending carts should return HTTP 200.");

  const carts = await parseJson<Cart[]>(response);
  expectAscendingIds(
    carts.map((cart) => cart.id),
    "Cart IDs should be in ascending order.",
  );
});

test("Sort carts in descending order @master @api @carts", async ({ request }) => {
  const response = await request.get(
    buildApiUrl(Routes.GET_CARTS_SORTED, { order: "desc" }),
  );

  expectStatus(response, 200, "Getting descending carts should return HTTP 200.");

  const carts = await parseJson<Cart[]>(response);
  expectDescendingIds(
    carts.map((cart) => cart.id),
    "Cart IDs should be in descending order.",
  );
});

test("Create cart returns the submitted user and products @master @api @carts @crud", async ({ request }) => {
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const requestData = {
    userId,
    date: "2026-12-15",
    products: apiData.cart.create.products,
  };
  const response = await request.post(buildApiUrl(Routes.CREATE_CART, {}), {
    data: requestData,
  });

  expectStatus(response, 201, "Creating a cart should return HTTP 201.");

  const cart = await parseJson<Cart>(response);
  expect(Number.isInteger(cart.id), "The created cart should return an ID.").toBe(true);
  expect(cart.userId, "The created cart user ID should match the request.")
    .toBe(userId);
  expect(cart.products, "The created cart products should match the request.")
    .toEqual(requestData.products);
});

test("Update cart returns the changed product quantity @master @api @carts @crud", async ({ request }) => {
  const cartId = getRequiredNumberEnvironmentValue("CART_ID");
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const requestData = {
    userId,
    date: "2026-12-15",
    products: apiData.cart.update.products,
  };
  const response = await request.put(
    buildApiUrl(Routes.UPDATE_CART, { id: cartId }),
    { data: requestData },
  );

  expectStatus(response, 200, "Updating a cart should return HTTP 200.");

  const cart = await parseJson<Cart>(response);
  expect(cart.id, "The updated cart ID should match the requested ID.").toBe(cartId);
  expect(cart.products, "The updated cart products should match the request.")
    .toEqual(requestData.products);
});

test("Delete cart processes the request successfully @master @api @carts @crud", async ({ request }) => {
  const cartId = getRequiredNumberEnvironmentValue("CART_ID");
  const response = await request.delete(
    buildApiUrl(Routes.DELETE_CART, { id: cartId }),
  );

  expectStatus(response, 200, "Deleting a cart should return HTTP 200.");

  const deletedCart = await parseJson<Cart>(response);
  expect(deletedCart.id, "The deleted cart ID should match the requested ID.")
    .toBe(cartId);
});
