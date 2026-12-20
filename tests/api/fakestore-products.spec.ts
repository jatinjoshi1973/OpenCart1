import { test, expect } from "@playwright/test";
import { Routes } from "../../api/endpoints/routes";
import {
  buildApiUrl,
  expectAscendingIds,
  expectDescendingIds,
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
  image: string;
};

function expectProductFields(product: Product, message: string): void {
  expect(Number.isInteger(product.id), `${message}: id should be an integer.`).toBe(true);
  expect(typeof product.title, `${message}: title should be a string.`).toBe("string");
  expect(typeof product.price, `${message}: price should be a number.`).toBe("number");
  expect(typeof product.category, `${message}: category should be a string.`).toBe("string");
  expect(typeof product.image, `${message}: image should be a string.`).toBe("string");
}

test("Get all products returns a non-empty product array @master @api @products", async ({ request }) => {
  const response = await request.get(buildApiUrl(Routes.GET_ALL_PRODUCTS, {}));
  expectStatus(response, 200, "Getting all products should return HTTP 200.");

  const products = await parseJson<Product[]>(response);
  expect(Array.isArray(products), "The products response should be an array.").toBe(true);
  expect(products.length, "The products response should not be empty.").toBeGreaterThan(0);
  products.forEach((product, index) => expectProductFields(product, `Product at index ${index}`));
});

test("Get product by ID returns the requested product @master @api @products", async ({ request }) => {
  const productId = getRequiredNumberEnvironmentValue("PRODUCT_ID");
  const response = await request.get(
    buildApiUrl(Routes.GET_PRODUCT_BY_ID, { id: productId }),
  );

  expectStatus(response, 200, "Getting a product by ID should return HTTP 200.");

  const product = await parseJson<Product>(response);
  expect(product.id, "The returned product ID should match the requested ID.")
    .toBe(productId);
  expectProductFields(product, "The requested product");
});

test("Get products with limit returns the requested count @master @api @products", async ({ request }) => {
  const limit = getRequiredNumberEnvironmentValue("LIMIT");
  const response = await request.get(
    buildApiUrl(Routes.GET_PRODUCTS_WITH_LIMIT, { limit }),
  );

  expectStatus(response, 200, "Getting limited products should return HTTP 200.");

  const products = await parseJson<Product[]>(response);
  expect(Array.isArray(products), "The limited products response should be an array.").toBe(true);
  expect(products.length, "The returned product count should match the requested limit.")
    .toBe(limit);
});

test("Sort products in ascending order @master @api @products", async ({ request }) => {
  const response = await request.get(
    buildApiUrl(Routes.GET_PRODUCTS_SORTED, { order: "asc" }),
  );

  expectStatus(response, 200, "Getting ascending products should return HTTP 200.");

  const products = await parseJson<Product[]>(response);
  expectAscendingIds(
    products.map((product) => product.id),
    "Product IDs should be in ascending order.",
  );
});

test("Sort products in descending order @master @api @products", async ({ request }) => {
  const response = await request.get(
    buildApiUrl(Routes.GET_PRODUCTS_SORTED, { order: "desc" }),
  );

  expectStatus(response, 200, "Getting descending products should return HTTP 200.");

  const products = await parseJson<Product[]>(response);
  expectDescendingIds(
    products.map((product) => product.id),
    "Product IDs should be in descending order.",
  );
});

test("Get all product categories returns a non-empty array @master @api @products", async ({ request }) => {
  const response = await request.get(buildApiUrl(Routes.GET_ALL_CATEGORIES, {}));
  expectStatus(response, 200, "Getting product categories should return HTTP 200.");

  const categories = await parseJson<string[]>(response);
  expect(Array.isArray(categories), "The categories response should be an array.").toBe(true);
  expect(categories.length, "The categories response should not be empty.").toBeGreaterThan(0);
});

test("Get products by category returns only the requested category @master @api @products", async ({ request }) => {
  const category = "electronics";
  const response = await request.get(
    buildApiUrl(Routes.GET_PRODUCTS_BY_CATEGORY, { category }),
  );

  expectStatus(response, 200, "Getting products by category should return HTTP 200.");

  const products = await parseJson<Product[]>(response);
  expect(Array.isArray(products), "The category response should be an array.").toBe(true);
  expect(products.length, "The category response should not be empty.").toBeGreaterThan(0);
  products.forEach((product) =>
    expect(product.category, "Every returned product should match the requested category.")
      .toBe(category),
  );
});

test("Create product returns the submitted product details @master @api @products @crud", async ({ request }) => {
  const response = await request.post(buildApiUrl(Routes.CREATE_PRODUCT, {}), {
    data: apiData.product.create,
  });

  expectStatus(response, 201, "Creating a product should return HTTP 201.");

  const product = await parseJson<Product>(response);
  expect(Number.isInteger(product.id), "The created product should return an ID.").toBe(true);
  expect(product.title, "The created product title should match the request.")
    .toBe(apiData.product.create.title);
  expect(product.price, "The created product price should match the request.")
    .toBe(apiData.product.create.price);
  expect(product.category, "The created product category should match the request.")
    .toBe(apiData.product.create.category);
});

test("Update product returns the requested changes @master @api @products @crud", async ({ request }) => {
  const productId = getRequiredNumberEnvironmentValue("PRODUCT_ID");
  const response = await request.put(
    buildApiUrl(Routes.UPDATE_PRODUCT, { id: productId }),
    { data: apiData.product.update },
  );

  expectStatus(response, 200, "Updating a product should return HTTP 200.");

  const product = await parseJson<Product>(response);
  expect(product.id, "The updated product ID should match the requested ID.")
    .toBe(productId);
  expect(product.title, "The updated product title should match the request.")
    .toBe(apiData.product.update.title);
  expect(product.price, "The updated product price should match the request.")
    .toBe(apiData.product.update.price);
  expect(product.description, "The updated product description should match the request.")
    .toBe(apiData.product.update.description);
});

test("Delete product processes the request successfully @master @api @products @crud", async ({ request }) => {
  const productId = getRequiredNumberEnvironmentValue("PRODUCT_ID");
  const response = await request.delete(
    buildApiUrl(Routes.DELETE_PRODUCT, { id: productId }),
  );

  expectStatus(response, 200, "Deleting a product should return HTTP 200.");

  const deletedProduct = await parseJson<Product>(response);
  expect(deletedProduct.id, "The deleted product ID should match the requested ID.")
    .toBe(productId);
});
