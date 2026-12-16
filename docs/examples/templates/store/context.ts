import { createContext, useContext } from 'react';
import type { CartLine, CategoryId, Product, ProductFinish, ProductOption, Promo, Scenario, StoreApi } from './data';

export type Route =
  | { page: 'home' }
  | { page: 'shop', category?: CategoryId }
  | { page: 'search', text: string }
  | { page: 'product', productId: string, preview?: Product, buy?: boolean }
  | { page: 'bag' }
  | { page: 'checkout', step: number }
  | { page: 'confirmation', orderId: string }
  | { page: 'orders' }
  | { page: 'order', orderId: string }
  | { page: 'wishlist' };

export interface AddToCartInput {
  product: Product
  color: ProductFinish
  option: ProductOption
  care: boolean
  quantity: number
}

export type RequestStatus = 'loading' | 'ready' | 'error';

export interface StoreContextValue {
  api: StoreApi
  scenario: Scenario
  route: Route
  navigate(route: Route, morphFrom?: HTMLElement | null): void
  lines: CartLine[]
  linesStatus: RequestStatus
  retryLines(): void
  changeLines(lines: CartLine[]): void
  addToCart(input: AddToCartInput): void
  promo: Promo | null
  changePromo(promo: Promo | null): void
  openSearch(): void
  favourites: string[]
  favouritesStatus: RequestStatus
  retryFavourites(): void
  toggleFavourite(productId: string): void
  container: HTMLElement | null
  compact: boolean
}

export const StoreContext = createContext<StoreContextValue | null>(null);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreTemplate');
  return context;
};
