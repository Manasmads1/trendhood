'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Clock3, PackageCheck, Search, Truck } from 'lucide-react';
import { storeConfig, formatINR } from '@/lib/config';

const steps = [
  { label: 'Order received', icon: Check },
  { label: 'Payment / address review', icon: Clock3 },
  { label: 'Packed and handed over', icon: PackageCheck },
  { label: 'Delivered', icon: Truck },
];
type TrackingOrder = { order_id: string; product_name: string; total_amount: number; order_status: string };
type TrackingResult = { order: TrackingOrder; history: { status: string; note?: string; created_at: string }[] };

export default function TrackOrderPage() {
  const params = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  const [orderId, setOrderId] = useState(params.get('orderId') ?? '');
  const [phone, setPhone] = useState(params.get('phone') ?? '');
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setResult(null);
    if (!/^ORD-\d+$/.test(orderId.trim().toUpperCase())) { setError('Enter the order ID from your receipt, like ORD-1001.'); return; }
    if (!/^(?:\+91[- ]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) { setError('Enter the calling number used at checkout.'); return; }
    setLoading(true);
    try { const response = await fetch(`/api/orders?orderId=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(phone)}`); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? 'No matching order was found.'); setResult(data); }
    catch (err) { setError(err instanceof Error ? err.message : 'Tracking is unavailable.'); }
    finally { setLoading(false); }
  };
  const currentIndex = result ? Math.max(0, steps.findIndex((step) => step.label.toLowerCase().includes(String(result.order.order_status).replaceAll('_', ' ')))) : -1;
  return <div className="dark-canvas min-h-screen bg-[#0F1B3D] text-[#0F1B3D]"><header className="border-b border-[#0F1B3D]/10"><div className="container flex h-[74px] items-center justify-between"><Link href="/" className="focus-ring flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.13em] text-[#0F1B3D]"><ArrowLeft size={15} /> Back to shopping</Link><Link href="/" className="focus-ring motion-link font-serif text-2xl">TrendHood</Link><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0F1B3D]">Track order</span></div></header><main className="container py-12 md:py-20"><div className="mx-auto max-w-[880px]"><div className="max-w-[620px]"><p className="eyebrow mb-3">A little peace of mind</p><h1 className="display text-5xl leading-[.96] sm:text-7xl">Where is your<br /><i>TrendHood</i> parcel?</h1><p className="mt-6 max-w-[470px] text-sm leading-relaxed text-[#0F1B3D]">Use your order ID and the calling number from checkout. We only show the matching order details.</p></div><form onSubmit={submit} className="mt-10 rounded-[28px] bg-[#FFFFFF] p-5 shadow-[0_18px_60px_rgba(15,27,61,.06)] sm:p-8"><div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><label className="grid gap-1.5 text-xs font-bold">Order ID<input value={orderId} onChange={(event) => setOrderId(event.target.value)} className="focus-ring h-12 w-full rounded-[14px] border border-[#0F1B3D]/10 bg-white/70 px-4 text-sm uppercase outline-none focus:border-[#FF3D8B]" placeholder="ORD-1001" /></label><label className="grid gap-1.5 text-xs font-bold">Calling number<input value={phone} onChange={(event) => setPhone(event.target.value)} className="focus-ring h-12 w-full rounded-[14px] border border-[#0F1B3D]/10 bg-white/70 px-4 text-sm outline-none focus:border-[#FF3D8B]" placeholder="98765 43210" inputMode="tel" /></label><button disabled={loading} className="focus-ring flex h-12 items-center justify-center gap-2 rounded-full bg-[#0F1B3D] px-6 text-xs font-extrabold uppercase tracking-[.12em] text-white transition hover:bg-[#FF3D8B] disabled:opacity-60">{loading ? 'Checking…' : 'Track'} <Search size={15} /></button></div>{error && <p className="mt-4 text-xs font-bold text-[#FF3D8B]" role="alert">{error}</p>}</form>{result && <section className="mt-8 rounded-[28px] border border-[#0F1B3D]/10 bg-[#FFFFFF] p-5 sm:p-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div><span className="rounded-full bg-[#FFFFFF] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.13em] text-[#0F1B3D]">{result.order.order_status.replaceAll('_', ' ')}</span><h2 className="mt-4 font-serif text-3xl">{result.order.order_id}</h2><p className="mt-1 text-sm text-[#0F1B3D]">{result.order.product_name}</p></div><p className="text-2xl font-extrabold">{formatINR(result.order.total_amount)}</p></div><div className="mt-10 grid gap-0 sm:grid-cols-4">{steps.map((step, index) => { const Icon = step.icon; return <div key={step.label} className="relative flex gap-3 pb-7 last:pb-0 sm:block sm:pb-0 sm:pr-5"><span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ${index <= currentIndex ? 'bg-[#FF3D8B] text-white' : 'bg-[#FFFFFF] text-[#0F1B3D]'}`}><Icon size={15} /></span><div className="relative z-10 bg-[#FFFFFF] sm:mt-4 sm:pr-2"><p className="text-sm font-extrabold">{step.label}</p><p className="mt-1 text-xs leading-relaxed text-[#0F1B3D]">{result.history[index]?.note ?? 'We will update this stage as your order moves.'}</p></div></div>; })}</div><div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#0F1B3D]/10 pt-5"><a href={storeConfig.support.whatsappHref} target="_blank" rel="noreferrer" className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#0F1B3D] px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em] text-white">WhatsApp support <ChevronRight size={14} /></a></div></section>}</div></main></div>;
}
