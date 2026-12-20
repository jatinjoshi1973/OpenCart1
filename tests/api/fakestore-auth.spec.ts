import { test, expect } from "@playwright/test";
import { Routes } from "../../api/endpoints/routes";
import {
  buildApiUrl,
  expectStatus,
  getRequiredEnvironmentValue,
  parseJson,
} from "../../api/utils/apiTestUtils";

test("Successful login returns a non-empty token @master @api @auth", async ({ request }) => {
  const response = await request.post(buildApiUrl(Routes.AUTH_LOGIN, {}), {
    data: {
      username: getRequiredEnvironmentValue("USERNAME"),
      password: getRequiredEnvironmentValue("PASSWORD"),
    },
  });

  expectStatus(response, 201, "A valid login should return HTTP 201.");

  const body = await parseJson<{ token?: unknown }>(response);
  expect(body.token, "A successful login response should contain a token.").toBeTruthy();
  expect(typeof body.token, "The authentication token should be a string.").toBe("string");
  expect((body.token as string).trim().length, "The authentication token should not be empty.")
    .toBeGreaterThan(0);
});

test("Invalid login returns the expected authentication error @master @api @auth", async ({ request }) => {
  const response = await request.post(buildApiUrl(Routes.AUTH_LOGIN, {}), {
    data: {
      username: "invalid-api-user",
      password: "invalid-api-password",
    },
  });

  expectStatus(response, 401, "An invalid login should return HTTP 401.");

  const body = await response.text();
  expect(body, "The invalid login error message should match the API contract.")
    .toBe("username or password is incorrect");
});
