import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-server';
import { productFromRow, productToRow } from '@/lib/admin-data';
import { products as storefrontProducts } from '@/lib/products';

const productSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(1).max(5000),
  category: z.enum(['Clothes', 'Trending Wears', 'Accessories', 'Jewellery', 'Electronics']),
  subcategory: z.string().trim().min(1).max(100),
  price: z.number().int().positive(),
  originalPrice: z.number().int().positive().nullable().optional(),
  imageUrl: z.string().trim().url(),
  stockStatus: z.enum(['in_stock', 'out_of_stock']),
  stockQuantity: z.number().int().min(0).default(10),
});

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const allowedSlugs = new Set(storefrontProducts.map((product) => product.slug));
  const rows = storefrontProducts.map((product) => productToRow(product));
  const { error: syncError } = await auth.supabase!.from('products').upsert(rows, { onConflict: 'slug' });
  if (syncError) return NextResponse.json({ error: 'Could not synchronize the storefront catalogue. Apply the stock quantity migration, then retry.' }, { status: 500 });
  await auth.supabase!.from('products').update({ is_active: false }).not('slug', 'in', `(${Array.from(allowedSlugs).join(',')})`);
  const { data, error } = await auth.supabase!.from('products').select('*').eq('is_active', true).in('slug', Array.from(allowedSlugs)).order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: 'Could not load products.' }, { status: 500 });
  return NextResponse.json({ products: (data ?? []).map(productFromRow) });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Please check the product fields.' }, { status: 400 });
  const { data, error } = await auth.supabase!.from('products').insert(productToRow({
    title: parsed.data.title,
    slug: parsed.data.slug,
    description: parsed.data.description,
    category: parsed.data.category,
    subcategory: parsed.data.subcategory,
    price: parsed.data.price,
    originalPrice: parsed.data.originalPrice ?? undefined,
    imageUrl: parsed.data.imageUrl,
    stockStatus: parsed.data.stockStatus,
  })).select('*').single();
  if (error) return NextResponse.json({ error: error.code === '23505' ? 'That product slug is already in use.' : 'Could not add this product.' }, { status: 409 });
  return NextResponse.json({ product: productFromRow(data) }, { status: 201 });
}
