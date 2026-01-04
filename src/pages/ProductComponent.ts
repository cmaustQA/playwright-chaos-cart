import { Locator } from '@playwright/test';
import { ProductCategory, ProductWithStock } from '../domain/entities';
import { PageGetters } from '../domain/mock-factory';

/**
 * src/pages/ProductComponent.ts
 *
 * Represents a single product card on the PLP (Product Listing Page).
 *
 * ARCHITECTURE NOTE:
 * This class implements PageGetters<ProductWithStock>.
 * This ensures that every property defined in our Data Entity has a corresponding
 * getter method in our UI Component. If the API adds a field, this file will
 * fail to compile until the UI support is added.
 */
export class ProductComponent implements PageGetters<ProductWithStock> {
  private readonly container: Locator;

  constructor(container: Locator) {
    this.container = container;
  }

  // --- UI Interactors ---

  async getName(): Promise<string> {
    // We use .innerText() for strict content matching
    return await this.container.locator('[data-test="product-name"]').innerText();
  }

  async getPrice(): Promise<number> {
    const text = await this.container.locator('[data-test="product-price"]').innerText();
    // resilient parsing: removes currency symbols and whitespace
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  async getCategory(): Promise<ProductCategory> {
    // In a real app, this might be a data attribute or hidden field
    // We cast to our Enum to maintain type safety across the suite
    const categoryStr = await this.container.getAttribute('data-product-category');
    return categoryStr as ProductCategory;
  }

  async getIs_rental(): Promise<boolean> {
    // Check for the presence of a "Rental" badge or label
    return await this.container.locator('.badge-rental').isVisible();
  }

  async getImage(): Promise<string | undefined> {
    const src = await this.container.locator('img.product-img').getAttribute('src');
    return src || undefined;
  }

  async getId(): Promise<string> {
    // IDs are often hidden in the DOM for analytics/tracking
    return (await this.container.getAttribute('data-id')) ?? '';
  }

  // --- Composite/Intersection Data ---

  /**
   * Inventory data is often derived from UI state (e.g., "In Stock" labels)
   * rather than a direct text value.
   */
  async getStock(): Promise<number> {
    const isOutOfStock = await this.container.locator('.out-of-stock-label').isVisible();
    return isOutOfStock ? 0 : 99; // Simplified logic for UI representation
  }

  async getLocation(): Promise<string> {
    // Assuming location isn't visible on the card, we return a default
    // or mock value if this component is strictly for the grid view.
    return 'Unknown'; 
  }

  /**
   * Helper: clicks the specific product.
   * Not part of the Entity interface, but required for user interaction.
   */
  async addToCart(): Promise<void> {
    await this.container.locator('[data-test="add-to-cart"]').click();
  }
}