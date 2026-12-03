import { z } from 'zod';
import { getSupabaseAdmin, supabaseConfigured } from '@/lib/supabase-server';
import { privateJson, rateLimit, rejectDisallowedOrigin } from '@/lib/api-security';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const orderIdPattern = /^ORD-[A-Z0-9]+$/;
const phonePattern = /^(?:\+91[- ]?)?[6-9]\d{9}$/;

async function hasImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.length >= 8 && bytes.slice(0, 8).every((value, index) => value === [137, 80, 78, 71, 13, 10, 26, 10][index]);
  const webp = bytes.length >= 12 && String.fromCharCode(...Array.from(bytes.slice(0, 4))) === 'RIFF' && String.fromCharCode(...Array.from(bytes.slice(8, 12))) === 'WEBP';
  return jpeg || png || webp;
}

export async function POST(request: Request) {
  const originError = rejectDisallowedOrigin(request);
  const abuseError = rateLimit(request, 'payment-proof', 5);
  if (originError) return originError;
  if (abuseError) return abuseError;
  if (!supabaseConfigured) return privateJson({ error: 'Payment proof is unavailable until the order service is connected.' }, { status: 503 });
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_FILE_SIZE + 32_768) return privateJson({ error: 'Upload a screenshot under 5MB.' }, { status: 413 });
  const form = await request.formData().catch(() => null);
  if (!form) return privateJson({ error: 'Could not read the upload.' }, { status: 400 });
  const requestedOrderId = String(form.get('orderId') ?? '').trim().toUpperCase();
  const phone = String(form.get('phone') ?? '').trim();
  const utr = String(form.get('utr') ?? '').trim();
  const file = form.get('file');
  if (!orderIdPattern.test(requestedOrderId) || !phonePattern.test(phone.replace(/\s/g, ''))) return privateJson({ error: 'Enter the order ID and calling number used at checkout.' }, { status: 400 });
  if (!z.string().regex(/^\d{12}$/).safeParse(utr).success) return privateJson({ error: 'UTR must be exactly 12 digits.' }, { status: 400 });
  if (!(file instanceof File) || !allowedTypes.has(file.type) || file.size === 0 || file.size > MAX_FILE_SIZE || !(await hasImageSignature(file))) return privateJson({ error: 'Upload a valid JPG, PNG, or WebP screenshot under 5MB.' }, { status: 400 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return privateJson({ error: 'Payment proof is unavailable.' }, { status: 503 });
  const { data: order } = await supabase.from('orders').select('id,order_id,payment_status,order_status').eq('order_id', requestedOrderId).eq('calling_number', phone).eq('payment_method', 'upi').maybeSingle();
  if (!order) return privateJson({ error: 'No matching UPI order was found.' }, { status: 404 });
  if (!['awaiting_screenshot', 'rejected'].includes(order.payment_status) || !['awaiting_payment_screenshot', 'payment_proof_submitted'].includes(order.order_status)) return privateJson({ error: 'This order is not accepting a new payment proof.' }, { status: 409 });
  const path = `${order.id}/${crypto.randomUUID()}.${file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'}`;
  const upload = await supabase.storage.from('payment-screenshots').upload(path, file, { contentType: file.type, upsert: false });
  if (upload.error) return privateJson({ error: 'Could not upload the payment screenshot.' }, { status: 500 });
  const { error } = await supabase.from('orders').update({ screenshot_path: path, utr_number: utr, payment_status: 'proof_submitted', order_status: 'payment_proof_submitted' }).eq('id', order.id);
  if (error) {
    await supabase.storage.from('payment-screenshots').remove([path]);
    return privateJson({ error: 'Could not update the order with this proof.' }, { status: 500 });
  }
  const verification = await supabase.from('payment_verifications').insert({ order_id: order.id, screenshot_path: path, utr_number: utr, decision: 'submitted' });
  const history = await supabase.from('order_status_history').insert({ order_id: order.id, status: 'payment_proof_submitted', note: 'Customer submitted UPI proof' });
  if (verification.error || history.error) return privateJson({ error: 'Proof was saved, but its audit history is incomplete. Please contact support.' }, { status: 500 });
  return privateJson({ ok: true, orderId: requestedOrderId });
}
