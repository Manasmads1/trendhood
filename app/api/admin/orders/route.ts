import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-server';
import { orderStatusLabel, orderTone } from '@/lib/admin-data';

const labelToStatus: Record<string, string> = {
  Pending: 'pending',
  'Order received': 'order_received_cod',
  'Awaiting payment screenshot': 'awaiting_payment_screenshot',
  'Payment proof submitted': 'payment_proof_submitted',
  'Payment verified': 'payment_verified',
  'Booked on Meesho': 'booked_on_meesho',
  Shipped: 'shipped',
  Delivered: 'delivered',
  Cancelled: 'cancelled',
};

const updateSchema = z.object({
  orderStatus: z.enum(['pending', 'order_received_cod', 'awaiting_payment_screenshot', 'payment_proof_submitted', 'payment_verified', 'booked_on_meesho', 'shipped', 'delivered', 'cancelled']).optional(),
  paymentStatus: z.enum(['pending', 'awaiting_screenshot', 'proof_submitted', 'verified', 'rejected']).optional(),
});

function orderFromRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    orderNumber: String(row.order_id),
    name: String(row.customer_name),
    item: String(row.product_name),
    amount: Number(row.total_amount),
    method: row.payment_method === 'upi' ? 'UPI' as const : 'COD' as const,
    status: orderStatusLabel(String(row.order_status)),
    statusCode: String(row.order_status),
    paymentStatus: String(row.payment_status),
    callingNumber: String(row.calling_number ?? ''),
    whatsappNumber: String(row.whatsapp_number ?? ''),
    houseFlat: String(row.house_flat ?? ''),
    street: String(row.street ?? ''),
    landmark: String(row.landmark ?? ''),
    city: String(row.city ?? ''),
    state: String(row.state ?? ''),
    pincode: String(row.pincode ?? ''),
    fullAddress: String(row.full_address ?? ''),
    googleMapsLink: String(row.google_maps_link ?? ''),
    specialNote: String(row.special_note ?? ''),
    itemPrice: Number(row.item_price ?? 0),
    deliveryCharge: Number(row.delivery_charge ?? 0),
    deliveryType: String(row.delivery_type ?? ''),
    productImage: String(row.product_image ?? ''),
    utrNumber: String(row.utr_number ?? ''),
    tone: orderTone(String(row.order_status)),
    createdAt: String(row.created_at),
  };
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const { data, error } = await auth.supabase!.from('orders').select('*').order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: 'Could not load orders.' }, { status: 500 });
  return NextResponse.json({ orders: (data ?? []).map(orderFromRow) });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const body = await request.json().catch(() => null) as { id?: string; status?: string; paymentStatus?: string } | null;
  const parsed = updateSchema.safeParse({ orderStatus: body?.status ? labelToStatus[body.status] : undefined, paymentStatus: body?.paymentStatus });
  if (!parsed.success || !body?.id || (!parsed.data.orderStatus && !parsed.data.paymentStatus)) {
    return NextResponse.json({ error: 'Choose an order update first.' }, { status: 400 });
  }
  const updates: Record<string, string> = {};
  if (parsed.data.orderStatus) updates.order_status = parsed.data.orderStatus;
  if (parsed.data.paymentStatus) updates.payment_status = parsed.data.paymentStatus;
  const { data, error } = await auth.supabase!.from('orders').update(updates).eq('id', body.id).select('*').single();
  if (error) return NextResponse.json({ error: 'Could not update this order.' }, { status: 500 });
  if (parsed.data.orderStatus) {
    await auth.supabase!.from('order_status_history').insert({ order_id: body.id, status: parsed.data.orderStatus, note: 'Updated from owner studio', changed_by: auth.user!.id });
  }
  return NextResponse.json({ order: orderFromRow(data) });
}
