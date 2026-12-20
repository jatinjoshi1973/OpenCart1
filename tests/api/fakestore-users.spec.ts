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

type User = {
  id: number;
  email: string;
  username: string;
  password: string;
  name: {
    firstname: string;
    lastname: string;
  };
  address: {
    city: string;
    street: string;
    number: number;
    zipcode: string;
    geolocation: {
      lat: string;
      long: string;
    };
  };
  phone: string;
};

test("Get all users returns a non-empty array @master @api @users", async ({ request }) => {
  const response = await request.get(buildApiUrl(Routes.GET_ALL_USERS, {}));
  expectStatus(response, 200, "Getting all users should return HTTP 200.");

  const users = await parseJson<User[]>(response);
  expect(Array.isArray(users), "The users response should be an array.").toBe(true);
  expect(users.length, "The users response should not be empty.").toBeGreaterThan(0);
});

test("Get user by ID returns the requested user @master @api @users", async ({ request }) => {
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const response = await request.get(buildApiUrl(Routes.GET_USER_BY_ID, { id: userId }));

  expectStatus(response, 200, "Getting a user by ID should return HTTP 200.");

  const user = await parseJson<User>(response);
  expect(user.id, "The returned user ID should match the requested ID.").toBe(userId);
});

test("Get users with limit returns the requested count @master @api @users", async ({ request }) => {
  const limit = getRequiredNumberEnvironmentValue("LIMIT");
  const response = await request.get(
    buildApiUrl(Routes.GET_USERS_WITH_LIMIT, { limit }),
  );

  expectStatus(response, 200, "Getting limited users should return HTTP 200.");

  const users = await parseJson<User[]>(response);
  expect(Array.isArray(users), "The limited users response should be an array.").toBe(true);
  expect(users.length, "The returned user count should match the requested limit.")
    .toBe(limit);
});

test("Sort users in ascending order @master @api @users", async ({ request }) => {
  const response = await request.get(
    buildApiUrl(Routes.GET_USERS_SORTED, { order: "asc" }),
  );

  expectStatus(response, 200, "Getting ascending users should return HTTP 200.");

  const users = await parseJson<User[]>(response);
  expectAscendingIds(
    users.map((user) => user.id),
    "User IDs should be in ascending order.",
  );
});

test("Sort users in descending order @master @api @users", async ({ request }) => {
  const response = await request.get(
    buildApiUrl(Routes.GET_USERS_SORTED, { order: "desc" }),
  );

  expectStatus(response, 200, "Getting descending users should return HTTP 200.");

  const users = await parseJson<User[]>(response);
  expectDescendingIds(
    users.map((user) => user.id),
    "User IDs should be in descending order.",
  );
});

test("Create user returns the submitted user details @master @api @users @crud", async ({ request }) => {
  const response = await request.post(buildApiUrl(Routes.CREATE_USER, {}), {
    data: apiData.user.create,
  });

  expectStatus(response, 201, "Creating a user should return HTTP 201.");

  const user = await parseJson<User>(response);
  expect(Number.isInteger(user.id), "The created user should return an ID.").toBe(true);
  expect(Object.keys(user), "The create-user response should expose its generated ID.")
    .toEqual(["id"]);
});

test("Update user returns the requested changes @master @api @users @crud", async ({ request }) => {
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const response = await request.put(
    buildApiUrl(Routes.UPDATE_USER, { id: userId }),
    { data: apiData.user.update },
  );

  expectStatus(response, 200, "Updating a user should return HTTP 200.");

  const user = await parseJson<Omit<User, "id">>(response);
  expect(user.email, "The updated user email should match the request.")
    .toBe(apiData.user.update.email);
  expect(user.username, "The updated user username should match the request.")
    .toBe(apiData.user.update.username);
  expect(user.name.lastname, "The updated user's last name should match the request.")
    .toBe(apiData.user.update.name.lastname);
});

test("Delete user processes the request successfully @master @api @users @crud", async ({ request }) => {
  const userId = getRequiredNumberEnvironmentValue("USER_ID");
  const response = await request.delete(buildApiUrl(Routes.DELETE_USER, { id: userId }));

  expectStatus(response, 200, "Deleting a user should return HTTP 200.");

  const deletedUser = await parseJson<User>(response);
  expect(deletedUser.id, "The deleted user ID should match the requested ID.")
    .toBe(userId);
});
