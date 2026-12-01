import type { Category, Product } from '@/lib/products';

export const orderStatusLabels = {
  pending: 'Pending',
  order_received_cod: 'Order received',
  awaiting_payment_screenshot: 'Awaiting payment screenshot',
  payment_proof_submitted: 'Payment proof submitted',
  payment_verified: 'Payment verified',
  booked_on_meesho: 'Booked on Meesho',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
} as const;

export type OrderStatus = keyof typeof orderStatusLabels;
export type PaymentStatus = 'pending' | 'awaiting_screenshot' | 'proof_submitted' | 'verified' | 'rejected';

export const orderStatusOptions = Object.entries(orderStatusLabels).map(([value, label]) => ({ value: value as OrderStatus, label }));

export function orderStatusLabel(status: string) {
  return orderStatusLabels[status as OrderStatus] ?? status;
}

export function orderTone(status: string): 'clay' | 'sage' | 'ink' {
  if (['payment_proof_submitted', 'awaiting_payment_screenshot', 'cancelled'].includes(status)) return 'clay';
  if (['payment_verified', 'shipped', 'delivered'].includes(status)) return 'sage';
  return 'ink';
}

export function productFromRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    category: row.category as Category,
    subcategory: String(row.subcategory ?? ''),
    price: Number(row.price),
    originalPrice: row.original_price == null ? undefined : Number(row.original_price),
    imageUrl: String(row.image_url ?? ''),
    additionalImages: Array.isArray(row.additional_images) ? row.additional_images.map(String) : undefined,
    stockStatus: row.stock_status === 'out_of_stock' ? 'out_of_stock' : 'in_stock',
    stockQuantity: Number(row.stock_quantity ?? 10),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function productToRow(product: Partial<Product>) {
  return {
    title: product.title,
    slug: product.slug,
    description: product.description ?? '',
    category: product.category,
    subcategory: product.subcategory ?? '',
    price: product.price,
    original_price: product.originalPrice ?? null,
    image_url: product.imageUrl ?? '',
    additional_images: product.additionalImages ?? [],
    stock_status: product.stockStatus ?? 'in_stock',
    stock_quantity: product.stockQuantity ?? 10,
    is_active: true,
    is_demo: false,
  };
}
