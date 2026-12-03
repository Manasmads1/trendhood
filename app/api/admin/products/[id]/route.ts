import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-server';
import { productFromRow, productToRow } from '@/lib/admin-data';

const updateSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().trim().min(1).max(5000).optional(),
  category: z.enum(['Clothes', 'Trending Wears', 'Accessories', 'Jewellery', 'Electronics']).optional(),
  subcategory: z.string().trim().min(1).optional(),
  price: z.number().int().positive().optional(),
  originalPrice: z.number().int().positive().nullable().optional(),
  imageUrl: z.string().trim().url().optional(),
  stockStatus: z.enum(['in_stock', 'out_of_stock']).optional(),
  stockQuantity: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  if (!z.string().uuid().safeParse(params.id).success) return NextResponse.json({ error: 'Invalid product identifier.' }, { status: 400 });
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please check the product fields.' }, { status: 400 });
  const row = productToRow({ ...parsed.data, originalPrice: parsed.data.originalPrice ?? undefined });
  const updates = Object.fromEntries(Object.entries(row).filter(([, value]) => value !== undefined));
  if (parsed.data.isActive !== undefined) updates.is_active = parsed.data.isActive;
  const { data, error } = await auth.supabase!.from('products').update(updates).eq('id', params.id).select('*').single();
  if (error) return NextResponse.json({ error: error.code === '23505' ? 'That product slug is already in use.' : 'Could not update this product.' }, { status: 409 });
  return NextResponse.json({ product: productFromRow(data) });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  if (!z.string().uuid().safeParse(params.id).success) return NextResponse.json({ error: 'Invalid product identifier.' }, { status: 400 });
  const { error } = await auth.supabase!.from('products').update({ is_active: false }).eq('id', params.id);
  if (error) return NextResponse.json({ error: 'Could not archive this product.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
