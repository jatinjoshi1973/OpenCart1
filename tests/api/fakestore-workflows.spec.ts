import { test, expect } from "@playwright/test";
import { Routes } from "../../api/endpoints/routes";
import {
  buildApiUrl,
  expectStatus,
  getRequiredNumberEnvironmentValue,
  parseJson,
} from "../../api/utils/apiTestUtils";
import apiData from "../../testdata/fakestore-api.json";

type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
};

type User = {
  id: number;
  email: string;
  username: string;
  name: {
    firstname: string;
    lastname: string;
  };
};

type Cart = {
  id: number;
  userId: number;
  products: Array<{
    productId: number;
    quantity: number;
  }>;
};

test("Product create-update-delete workflow @master @api @products @workflow", async ({ request }) => {
  const createResponse = await request.post(buildApiUrl(Routes.CREATE_PRODUCT, {}), {
    data: apiData.product.create,
  });
  expectStatus(createResponse, 201, "The product workflow create step should return HTTP 201.");

  const createdProduct = await parseJson<Product>(createResponse);
  expect(Number.isInteger(createdProduct.id), "The create step should return a product ID.")
    .toBe(true);

  const updateResponse = await request.put(
    buildApiUrl(Routes.UPDATE_PRODUCT, { id: createdProduct.id }),
    { data: apiData.product.update },
  );
  expectStatus(updateResponse, 200, "The product workflow update step should return HTTP 200.");

  const updatedProduct = await parseJson<Product>(updateResponse);
  expect(updatedProduct.id, "The update step should reuse the created product ID.")
    .toBe(createdProduct.id);
  expect(updatedProduct.title, "The update step should return the updated title.")
    .toBe(apiData.product.update.title);
  expect(updatedProduct.price, "The update step should return the updated price.")
    .toBe(apiData.product.update.price);

  const deleteResponse = await request.delete(
    buildApiUrl(Routes.DELETE_PRODUCT, { id: createdProduct.id }),
  );
  expectStatus(deleteResponse, 200, "The product workflow delete step should return HTTP 200.");
});

test("User create-update-delete workflow @master @api @users @workflow", async ({ request }) => {
  const createResponse = await request.post(buildApiUrl(Routes.CREATE_USER, {}), {
    data: apiData.user.create,
  });
  expectStatus(createResponse, 201, "The user workflow create step should return HTTP 201.");

  const createdUser = await parseJson<User>(createResponse);
  expect(Number.isInteger(createdUser.id), "The create step should return a user ID.")
    .toBe(true);

  const updateResponse = await request.put(
    buildApiUrl(Routes.UPDATE_USER, { id: createdUser.id }),
    { data: apiData.user.update },
  );
  expectStatus(updateResponse, 200, "The user workflow update step should return HTTP 200.");

  const updatedUser = await parseJson<Omit<User, "id">>(updateResponse);
  expect(updatedUser.email, "The update step should return the updated email.")
    .toBe(apiData.user.update.email);
  expect(updatedUser.name.firstname, "The update step should return the updated first name.")
    .toBe(apiData.user.update.name.firstname);

  const deleteResponse = await request.delete(
    buildApiUrl(Routes.DELETE_USER, { id: createdUser.id }),
  );
  expectStatus(deleteResponse, 200, "The user workflow delete step should return HTTP 200.");
});

test("Cart create-update-delete workflow @master @api @carts @workflow", async ({ request }) => {
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const createRequestData = {
    userId,
    date: "2026-12-15",
    products: apiData.cart.create.products,
  };
  const createResponse = await request.post(buildApiUrl(Routes.CREATE_CART, {}), {
    data: createRequestData,
  });
  expectStatus(createResponse, 201, "The cart workflow create step should return HTTP 201.");

  const createdCart = await parseJson<Cart>(createResponse);
  expect(Number.isInteger(createdCart.id), "The create step should return a cart ID.")
    .toBe(true);
  expect(createdCart.userId, "The create step should return the requested user ID.")
    .toBe(userId);
  expect(createdCart.products, "The create step should return the requested products.")
    .toEqual(createRequestData.products);

  const updateRequestData = {
    userId,
    date: "2026-12-15",
    products: apiData.cart.update.products,
  };
  const updateResponse = await request.put(
    buildApiUrl(Routes.UPDATE_CART, { id: createdCart.id }),
    { data: updateRequestData },
  );
  expectStatus(updateResponse, 200, "The cart workflow update step should return HTTP 200.");

  const updatedCart = await parseJson<Cart>(updateResponse);
  expect(updatedCart.id, "The update step should reuse the created cart ID.")
    .toBe(createdCart.id);
  expect(updatedCart.products, "The update step should return the changed quantity.")
    .toEqual(updateRequestData.products);

  const deleteResponse = await request.delete(
    buildApiUrl(Routes.DELETE_CART, { id: createdCart.id }),
  );
  expectStatus(deleteResponse, 200, "The cart workflow delete step should return HTTP 200.");
});
