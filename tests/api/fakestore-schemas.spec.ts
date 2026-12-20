import { test, expect } from "@playwright/test";
import { Routes } from "../../api/endpoints/routes";
import {
  buildApiUrl,
  expectJsonSchema,
  expectStatus,
  getRequiredNumberEnvironmentValue,
  parseJson,
} from "../../api/utils/apiTestUtils";
import productSchema from "../../api/schemas/product_api_schema.json";
import userSchema from "../../api/schemas/user_api_schema.json";
import cartSchema from "../../api/schemas/cart_api_schema.json";

test("Product response conforms to the product JSON schema @master @api @schema", async ({ request }) => {
  const productId = getRequiredNumberEnvironmentValue("PRODUCT_ID");
  const response = await request.get(
    buildApiUrl(Routes.GET_PRODUCT_BY_ID, { id: productId }),
  );

  expectStatus(response, 200, "Getting a product schema sample should return HTTP 200.");

  const product = await parseJson<unknown>(response);
  expectJsonSchema(product, productSchema, "Product response");
  expect((product as { id: number }).id, "The schema sample should use the requested product ID.")
    .toBe(productId);
});

test("User response conforms to the user JSON schema @master @api @schema", async ({ request }) => {
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const response = await request.get(
    buildApiUrl(Routes.GET_USER_BY_ID, { id: userId }),
  );

  expectStatus(response, 200, "Getting a user schema sample should return HTTP 200.");

  const user = await parseJson<unknown>(response);
  expectJsonSchema(user, userSchema, "User response");
  expect((user as { id: number }).id, "The schema sample should use the requested user ID.")
    .toBe(userId);
});

test("Cart response conforms to the cart JSON schema @master @api @schema", async ({ request }) => {
  const cartId = getRequiredNumberEnvironmentValue("CART_ID");
  const response = await request.get(
    buildApiUrl(Routes.GET_CART_BY_ID, { id: cartId }),
  );

  expectStatus(response, 200, "Getting a cart schema sample should return HTTP 200.");

  const cart = await parseJson<unknown>(response);
  expectJsonSchema(cart, cartSchema, "Cart response");
  expect((cart as { id: number }).id, "The schema sample should use the requested cart ID.")
    .toBe(cartId);
});
