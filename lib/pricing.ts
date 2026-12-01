import type { Product } from '@/lib/products';

/** Catalogue prices remain the owner/base prices; these helpers calculate the customer-facing sale price. */
export const CUSTOMER_MARKUP = 1.2;
export const CUSTOMER_DISCOUNT_PERCENT = 25;

export function customerPrice(product: Pick<Product, 'price'>) {
  return Math.round((product.price * CUSTOMER_MARKUP) / 100) * 100;
}

export function customerCompareAtPrice(product: Pick<Product, 'price'>) {
  return Math.round(customerPrice(product) / (1 - CUSTOMER_DISCOUNT_PERCENT / 100) / 100) * 100;
}
