import { Product } from './entities';


/**
 * Transforms a rigid domain entity into a mutable test fixture.
 * * This type utility strips 'readonly' modifiers and optional flags (-?),
 * forcing the test author to explicitly define the full state of the object
 * to ensure deterministic tests.
 */
export type TestFixture<T> = {
  -readonly [K in keyof T]-?: T[K];
};

/**
 * Meta-programming utility to enforce Page Object completeness.
 * * Maps data properties to getter method signatures (e.g., 'price' -> 'getPrice()').
 * If the API contract changes, implementing classes will throw compilation errors,
 * preventing silent failures in the UI layer.
 */
export type PageGetters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => Promise<T[K]>;
};

/**
 * Type-safe factory for creating valid mock payloads.
 * Validates that no required fields are missing from the mock data.
 * * @param template The base fixture with all strict requirements met.
 * @param overrides Partial data to overwrite specific fields for edge-case testing.
 */
export function createSafeMock<T>(
  template: TestFixture<T>, 
  overrides: Partial<T>
): T {
  const mock = { ...template, ...overrides };

  // Runtime validation to ensure our compile-time types aren't lying
  for (const key in mock) {
    if (mock[key] === null || mock[key] === undefined) {
      throw new Error(`Mock generation failed: Missing field '${key}'`);
    }
  }

  return mock as T; 
}