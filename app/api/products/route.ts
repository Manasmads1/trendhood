import { NextResponse } from 'next/server';
import { getStorefrontProducts } from '@/lib/storefront-products';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ products: await getStorefrontProducts() }, { headers: { 'Cache-Control': 'no-store' } });
}
