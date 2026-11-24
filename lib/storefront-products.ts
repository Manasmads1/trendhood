import { products as fallbackProducts, type Product } from '@/lib/products';
import { getSupabaseAdmin, supabaseConfigured } from '@/lib/supabase-server';
import { productFromRow } from '@/lib/admin-data';

export async function getStorefrontProducts(): Promise<Product[]> {
  if (!supabaseConfigured) return fallbackProducts;
  const supabase = getSupabaseAdmin();
  if (!supabase) return fallbackProducts;
  const { data, error } = await supabase.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false });
  return error || !data?.length ? fallbackProducts : data.map(productFromRow);
}

export async function getStorefrontProduct(slug: string) {
  const products = await getStorefrontProducts();
  return products.find((product) => product.slug === slug);
}
