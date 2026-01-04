/**
 * src/domain/entities.ts
 *
 * Core domain definitions mirroring the backend data contracts.
 * These types are the single source of truth for both API mocking and UI assertions.
 */

export enum ProductCategory {
  HAND_TOOLS = 'hand-tools',
  POWER_TOOLS = 'power-tools',
  OTHER = 'other',
}

/**
 * Standard API envelope for all backend responses.
 * @template T - The shape of the data payload.
 */
export interface ApiResponse<T> {
  data: T;
  status: number;
  timestamp: number;
}

export type SortOption = 'name_asc' | 'name_desc' | 'price_high' | 'price_low';

// Template Literal Type: Enforces valid API endpoints at compile time.
type Entity = 'products' | 'categories' | 'users';
export type ApiRoute = `/api/v1/${Entity}` | `/api/v1/${Entity}/${string}`;

export interface Inventory {
  stock: number;
  location: string;
}

/**
 * Represents the immutable product structure returned by the API.
 * Readonly modifiers ensure test code does not accidentally mutate expected data.
 */
export interface Product {
  readonly id: string;
  name: string;
  price: number;
  category: ProductCategory;
  is_rental: boolean;
  image?: string; // Optional field
}

// Intersection Type: The UI often combines product details with inventory availability.
export type ProductWithStock = Product & Inventory;