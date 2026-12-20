import { expect, type APIResponse } from "@playwright/test";
import Ajv, { type Schema } from "ajv";
import dotenv from "dotenv";
import { Routes } from "../endpoints/routes";

dotenv.config({ override: true });

export const API_BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

export function getRequiredEnvironmentValue(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Required environment variable ${name} is not set.`);
  }

  return value;
}

export function getRequiredNumberEnvironmentValue(name: string): number {
  const value = Number(getRequiredEnvironmentValue(name));

  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Environment variable ${name} must be a positive integer.`);
  }

  return value;
}

export function buildApiUrl(route: string, parameters: Record<string, string | number>): string {
  return `${API_BASE_URL}${Object.entries(parameters).reduce(
    (result, [name, value]) => result.replace(`{${name}}`, String(value)),
    route,
  )}`;
}

export function expectStatus(response: APIResponse, expectedStatus: number, message: string): void {
  expect(response.status(), message).toBe(expectedStatus);
}

export async function parseJson<T>(response: APIResponse): Promise<T> {
  const responseText = await response.text();
  expect(responseText, "The response body must contain JSON.").not.toBe("");

  return JSON.parse(responseText) as T;
}

export function expectJsonSchema(
  data: unknown,
  schema: Schema,
  schemaName: string,
): void {
  const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);
  const isValid = validate(data);
  const validationErrors = JSON.stringify(validate.errors, null, 2);

  expect(isValid, `${schemaName} validation failed:\n${validationErrors}`).toBe(true);
}

export function expectAscendingIds(ids: number[], message: string): void {
  expect(ids, message).toEqual([...ids].sort((left, right) => left - right));
}

export function expectDescendingIds(ids: number[], message: string): void {
  expect(ids, message).toEqual([...ids].sort((left, right) => right - left));
}
