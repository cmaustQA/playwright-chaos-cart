import { test as base } from '@playwright/test';
import { Product, ApiResponse } from '../domain/entities';

/**
 * Extension of the standard Playwright Test fixtures.
 * Declares domain-specific fixtures available to all tests in this project.
 */
type MockFixtures = {
  /**
   * Intercepts the product list API and returns a deterministic set of data.
   *
   * @param data - Array of product partials. The fixture handles wrapping this
   * in the standard API envelope (status, timestamp, etc.).
   * @example
   * test('demo', async ({ mockProducts }) => {
   * await mockProducts([{ name: 'Test Item', price: 99 }]);
   * });
   */
  mockProducts: (data: Partial<Product>[]) => Promise<void>;
};

/**
 * Custom test instance extending the base Playwright test runner.
 * This fixture pattern encapsulates network mocking logic, decoupling
 * test specs from API implementation details.
 */
export const test = base.extend<MockFixtures>({
  mockProducts: async ({ page }, use) => {
    // Define the implementation of the fixture
    const mockFn = async (data: Partial<Product>[]) => {
      const responsePayload: ApiResponse<Product[]> = {
        data: data as Product[],
        status: 200,
        timestamp: Date.now(),
      };

      // Strict network interception
      await page.route('**/products**', async (route) => {
        // eslint-disable-next-line no-console
        console.debug(`[Fixture] Intercepting /products. Returning ${data.length} items.`);

        await route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify(responsePayload),
          status: 200,
        });
      });
    };

    // Provide the fixture to the test execution
    await use(mockFn);
  },
});

// Re-export expect so tests only need to import from this one file
export { expect } from '@playwright/test';