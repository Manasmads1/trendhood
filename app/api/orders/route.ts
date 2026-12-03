import { z } from 'zod';
import { getSupabaseAdmin, supabaseConfigured } from '@/lib/supabase-server';
import { customerPrice } from '@/lib/pricing';
import { getStorefrontProduct } from '@/lib/storefront-products';
import { privateJson, rateLimit, rejectDisallowedOrigin } from '@/lib/api-security';

const phone = z.string().trim().regex(/^(?:\+91[- ]?)?[6-9]\d{9}$/);
const orderId = /^ORD-[A-Z0-9]+$/;
const bounded = (max: number) => z.string().trim().max(max);
const orderSchema = z.object({
  productSlug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  fullName: bounded(100).min(2),
  callingNumber: phone,
  whatsappNumber: phone,
  houseFlat: bounded(180).min(1),
  street: bounded(180).min(2),
  landmark: bounded(180).min(2),
  city: bounded(80).min(2),
  state: bounded(80).min(2),
  pincode: z.string().regex(/^\d{6}$/),
  googleMapsLink: z.string().trim().max(500).url().optional().or(z.literal('')),
  specialNote: bounded(240).optional(),
  deliveryType: z.enum(['standard', 'express']),
  paymentMethod: z.enum(['cod', 'upi']),
});

async function reserveOrderNumber(supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>>) {
  const { data, error } = await supabase.rpc('next_order_id');
  if (!error && typeof data === 'string' && data.startsWith('ORD-')) return data;
  const suffix = `${Date.now().toString(36)}${crypto.randomUUID().replaceAll('-', '').slice(0, 8)}`.toUpperCase();
  return `ORD-${suffix}`;
}

export async function GET(request: Request) {
  const originError = rejectDisallowedOrigin(request);
  const abuseError = rateLimit(request, 'order-track', 20);
  if (originError) return originError;
  if (abuseError) return abuseError;
  if (!supabaseConfigured) return privateJson({ error: 'Tracking is unavailable until the order service is connected.' }, { status: 503 });
  const url = new URL(request.url);
  const requestedOrderId = url.searchParams.get('orderId')?.trim().toUpperCase() ?? '';
  const callingNumber = url.searchParams.get('phone')?.trim() ?? '';
  if (!orderId.test(requestedOrderId) || !phone.safeParse(callingNumber).success) return privateJson({ error: 'Enter a valid order ID and calling number.' }, { status: 400 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return privateJson({ error: 'Tracking is unavailable.' }, { status: 503 });
  const { data: order, error } = await supabase.from('orders').select('id,order_id,product_name,product_image,total_amount,payment_method,payment_status,order_status,created_at').eq('order_id', requestedOrderId).eq('calling_number', callingNumber).maybeSingle();
  if (error || !order) return privateJson({ error: 'No matching order was found.' }, { status: 404 });
  const { data: history } = await supabase.from('order_status_history').select('status,created_at').eq('order_id', order.id).order('created_at', { ascending: true });
  return privateJson({ order, history: history ?? [] });
}

export async function POST(request: Request) {
  const originError = rejectDisallowedOrigin(request);
  const abuseError = rateLimit(request, 'order-create', 8);
  if (originError) return originError;
  if (abuseError) return abuseError;
  if (!supabaseConfigured) return privateJson({ error: 'Supabase is not configured for this environment yet.' }, { status: 503 });
  const body = await request.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return privateJson({ error: 'Please check the order details and try again.', fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return privateJson({ error: 'Order service is unavailable.' }, { status: 503 });

  const { data: databaseProduct, error: productError } = await supabase.from('products').select('id,title,image_url,price,stock_status,is_active').eq('slug', parsed.data.productSlug).eq('is_active', true).maybeSingle();
  const fallbackProduct = await getStorefrontProduct(parsed.data.productSlug);
  if (productError && !fallbackProduct) return privateJson({ error: 'This product is no longer available.' }, { status: 409 });
  if (!databaseProduct && !fallbackProduct) return privateJson({ error: 'This product is no longer available.' }, { status: 409 });
  if (databaseProduct && databaseProduct.stock_status !== 'in_stock') return privateJson({ error: 'This product is out of stock.' }, { status: 409 });
  if (!databaseProduct && fallbackProduct?.stockStatus !== 'in_stock') return privateJson({ error: 'This product is out of stock.' }, { status: 409 });
  const product = databaseProduct ?? { id: null, title: fallbackProduct!.title, image_url: fallbackProduct!.imageUrl, price: fallbackProduct!.price };

  const deliveryCharge = parsed.data.deliveryType === 'express' ? 5000 : 0;
  const orderStatus = parsed.data.paymentMethod === 'cod' ? 'order_received_cod' : 'awaiting_payment_screenshot';
  const paymentStatus = parsed.data.paymentMethod === 'cod' ? 'pending' : 'awaiting_screenshot';
  const orderNumber = await reserveOrderNumber(supabase);
  const address = `${parsed.data.houseFlat}, ${parsed.data.street}, ${parsed.data.landmark}, ${parsed.data.city}, ${parsed.data.state} — ${parsed.data.pincode}`;
  const itemPrice = customerPrice({ price: Number(product.price) });
  const { data: order, error: orderError } = await supabase.from('orders').insert({ order_id: orderNumber, product_id: product.id, product_name: product.title, product_image: product.image_url, customer_name: parsed.data.fullName, calling_number: parsed.data.callingNumber, whatsapp_number: parsed.data.whatsappNumber, house_flat: parsed.data.houseFlat, street: parsed.data.street, landmark: parsed.data.landmark, city: parsed.data.city, state: parsed.data.state, pincode: parsed.data.pincode, full_address: address, google_maps_link: parsed.data.googleMapsLink || null, special_note: parsed.data.specialNote || null, item_price: itemPrice, delivery_charge: deliveryCharge, total_amount: itemPrice + deliveryCharge, delivery_type: parsed.data.deliveryType, payment_method: parsed.data.paymentMethod, payment_status: paymentStatus, order_status: orderStatus }).select('id,order_id,total_amount,order_status,payment_method').single();
  if (orderError || !order) return privateJson({ error: 'We could not save the order. Please retry.' }, { status: 500 });
  const historyResult = await supabase.from('order_status_history').insert({ order_id: order.id, status: orderStatus, note: 'Order created from storefront' });
  if (historyResult.error) return privateJson({ error: 'The order was saved, but its tracking history could not be created. Please contact support.' }, { status: 500 });
  return privateJson({ order }, { status: 201 });
}
