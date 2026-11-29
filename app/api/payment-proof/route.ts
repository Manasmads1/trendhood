import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin, supabaseConfigured } from '@/lib/supabase-server';

export async function POST(request: Request) {
  if (!supabaseConfigured) return NextResponse.json({ error: 'Payment proof is unavailable until the order service is connected.' }, { status: 503 });
  const form = await request.formData();
  const orderId = String(form.get('orderId') ?? '').trim().toUpperCase();
  const phone = String(form.get('phone') ?? '').trim();
  const utr = String(form.get('utr') ?? '').trim();
  const file = form.get('file');
  if (!/^ORD-\d+$/.test(orderId) || !/^(?:\+91[- ]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) return NextResponse.json({ error: 'Enter the order ID and calling number used at checkout.' }, { status: 400 });
  if (!z.string().regex(/^\d{12}$/).safeParse(utr).success) return NextResponse.json({ error: 'UTR must be exactly 12 digits.' }, { status: 400 });
  if (!(file instanceof File) || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Upload a JPG, PNG, or WebP screenshot under 5MB.' }, { status: 400 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Payment proof is unavailable.' }, { status: 503 });
  const { data: order } = await supabase.from('orders').select('id,order_id').eq('order_id', orderId).eq('calling_number', phone).eq('payment_method', 'upi').maybeSingle();
  if (!order) return NextResponse.json({ error: 'No matching UPI order was found.' }, { status: 404 });
  const path = `${order.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
  const upload = await supabase.storage.from('payment-screenshots').upload(path, file, { contentType: file.type, upsert: false });
  if (upload.error) return NextResponse.json({ error: 'Could not upload the payment screenshot.' }, { status: 500 });
  const { error } = await supabase.from('orders').update({ screenshot_path: path, utr_number: utr, payment_status: 'proof_submitted', order_status: 'payment_proof_submitted' }).eq('id', order.id);
  if (error) return NextResponse.json({ error: 'Screenshot uploaded but order update failed. Please contact support.' }, { status: 500 });
  await supabase.from('payment_verifications').insert({ order_id: order.id, screenshot_path: path, utr_number: utr, decision: 'submitted' });
  await supabase.from('order_status_history').insert({ order_id: order.id, status: 'payment_proof_submitted', note: 'Customer submitted UPI proof' });
  return NextResponse.json({ ok: true, orderId });
}
