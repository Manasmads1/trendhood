'use client';
import { BrandLogo } from '@/components/brand-logo';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, MapPin, ShieldCheck, Smartphone } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { products as fallbackProducts, type Product } from '@/lib/products';
import { formatINR, storeConfig } from '@/lib/config';
import { customerPrice } from '@/lib/pricing';

const phoneSchema = z.string().trim().regex(/^(?:\+91[- ]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');
const formSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  callingNumber: phoneSchema,
  whatsappNumber: phoneSchema,
  houseFlat: z.string().trim().min(1, 'Required'),
  street: z.string().trim().min(2, 'Required'),
  landmark: z.string().trim().min(2, 'Required'),
  city: z.string().trim().min(2, 'Required'),
  state: z.string().trim().min(2, 'Required'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be exactly 6 digits'),
  googleMapsLink: z.string().trim().url('Enter a valid Google Maps URL').optional().or(z.literal('')),
  specialNote: z.string().max(240, 'Keep this under 240 characters').optional(),
  deliveryType: z.enum(['standard', 'express']),
  paymentMethod: z.enum(['cod', 'upi']),
});
type CheckoutValues = z.infer<typeof formSchema>;

const fieldClass = 'focus-ring h-12 w-full rounded-[14px] border border-[#0F1B3D]/10 bg-white/70 px-4 text-sm outline-none transition focus:border-[#FF3D8B]';

export default function CheckoutPage() {
  const [productSlug, setProductSlug] = useState('');
  const [sameNumber, setSameNumber] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState('TH-241124-001');
  const [submitError, setSubmitError] = useState('');
  const [productList, setProductList] = useState<Product[]>(fallbackProducts);
  const [productsLoaded, setProductsLoaded] = useState(false);
  useEffect(() => {
    setProductSlug(new URLSearchParams(window.location.search).get('product') ?? '');
    fetch('/api/products').then((response) => response.ok ? response.json() : null).then((result) => {
      if (result?.products) setProductList(result.products);
    }).catch(() => undefined).finally(() => setProductsLoaded(true));
  }, []);
  const product = useMemo(() => productList.find((item) => item.slug === productSlug), [productList, productSlug]);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<CheckoutValues>({ resolver: zodResolver(formSchema), defaultValues: { deliveryType: 'standard', paymentMethod: 'cod', whatsappNumber: '', googleMapsLink: '', specialNote: '' } });
  const deliveryType = watch('deliveryType');
  const itemTotal = product ? customerPrice(product) : 0;
  const deliveryCharge = deliveryType === 'express' ? storeConfig.delivery.express * 100 : storeConfig.delivery.standard * 100;
  const total = itemTotal + deliveryCharge;

  const onSubmit = async (values: CheckoutValues) => {
    setSubmitError('');
    if (!product) { setSubmitError('Choose a valid product before placing the order.'); return; }
    if (product.stockStatus !== 'in_stock') { setSubmitError('This product is out of stock. Please choose another item.'); return; }
    try {
      const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, productSlug: product.slug }) });
      const result = await response.json();
      if (response.ok) {
        setOrderId(result.order.order_id);
        if (values.paymentMethod === 'upi') {
          window.location.href = `/payment/${result.order.order_id}`;
          return;
        }
      } else {
        setSubmitError(result.error ?? 'We could not save this order. Please retry.');
        return;
      }
    } catch {
      setSubmitError('The order service is unavailable. Please try again when the storefront is connected.');
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
    setSubmitted(true);
  };

  if (!productsLoaded) return <div className="min-h-screen grid place-items-center bg-[#FFFFFF] text-sm text-[#0F1B3D]">Loading your selection…</div>;
  if (!product) return <div className="min-h-screen grid place-items-center bg-[#FFFFFF] p-6 text-center"><div><p className="eyebrow">Checkout link expired</p><h1 className="display mt-3 text-5xl">That product is not available.</h1><Link href="/#catalog" className="mt-6 inline-flex rounded-full bg-[#0F1B3D] px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em] text-white">Back to the edit</Link></div></div>;
  if (submitted) return <div className="dark-canvas min-h-screen bg-[#0F1B3D] text-[#0F1B3D]"><header className="border-b border-[#0F1B3D]/10"><div className="container flex h-[74px] items-center justify-between"><Link href="/" className="focus-ring motion-link"><BrandLogo /></Link><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0F1B3D]">Order receipt</span></div></header><main className="container py-12 md:py-20"><div className="mx-auto max-w-[700px] rounded-[30px] border border-[#0F1B3D]/10 bg-[#FFFFFF] p-6 shadow-[0_18px_60px_rgba(15,27,61,.08)] sm:p-10"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#FFFFFF] text-[#0F1B3D]"><Check size={22} /></span><p className="eyebrow mt-6">Order received</p><h1 className="display mt-2 text-5xl">Thank you, {watch('fullName') || 'there'}.</h1><p className="mt-4 text-sm leading-relaxed text-[#0F1B3D]">Your order is saved as <strong className="text-[#0F1B3D]">{orderId}</strong>.</p><div className="my-8 border-y border-[#0F1B3D]/10 py-6"><h2 className="font-serif text-xl">{product.title}</h2><p className="mt-1 text-sm font-extrabold">{formatINR(total)}</p></div><Link href={`/track-order?orderId=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(watch('callingNumber'))}`} className="focus-ring rounded-full bg-[#0F1B3D] px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em] text-white">Track order</Link></div></main></div>;

  return <div className="dark-canvas min-h-screen bg-[#0F1B3D] text-[#0F1B3D]"><header className="border-b border-[#0F1B3D]/10"><div className="container flex h-[74px] items-center justify-between"><Link href={`/product/${product.slug}`} className="focus-ring flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.13em] text-[#0F1B3D]"><ArrowLeft size={15} /> Back</Link><Link href="/" className="focus-ring motion-link"><BrandLogo /></Link><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0F1B3D]">Checkout</span></div></header><main className="container py-9 md:py-14"><div className="mx-auto grid max-w-[1080px] gap-8 lg:grid-cols-[1fr_360px] lg:items-start"><form onSubmit={handleSubmit(onSubmit)} className="rounded-[28px] bg-[#FFFFFF] p-5 shadow-[0_18px_60px_rgba(15,27,61,.06)] sm:p-8"><div className="mb-8"><p className="eyebrow mb-2">Almost yours</p><h1 className="display text-5xl">A few details,<br /><i>then we pack.</i></h1></div><div className="space-y-8"><section><div className="mb-4 flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#0F1B3D] text-xs font-bold text-white">1</span><h2 className="font-serif text-2xl">Your contact</h2></div><div className="grid gap-3 sm:grid-cols-2"><div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-bold">Full name</label><input {...register('fullName')} className={fieldClass} placeholder="Soni Bala" />{errors.fullName && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.fullName.message}</p>}</div><div><label className="mb-1.5 block text-xs font-bold">Calling number</label><input {...register('callingNumber')} onChange={(event) => { register('callingNumber').onChange(event); if (sameNumber) setValue('whatsappNumber', event.target.value); }} className={fieldClass} placeholder="98765 43210" inputMode="tel" />{errors.callingNumber && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.callingNumber.message}</p>}</div><div><label className="mb-1.5 block text-xs font-bold">WhatsApp number</label><input {...register('whatsappNumber')} className={fieldClass} placeholder="Same as calling number" inputMode="tel" />{errors.whatsappNumber && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.whatsappNumber.message}</p>}</div></div><label className="mt-3 flex items-center gap-2 text-xs text-[#0F1B3D]"><input type="checkbox" checked={sameNumber} onChange={(event) => { setSameNumber(event.target.checked); if (event.target.checked) setValue('whatsappNumber', watch('callingNumber')); }} className="h-4 w-4 accent-[#FF3D8B]" /> WhatsApp number is the same as calling number</label></section><section><div className="mb-4 flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#0F1B3D] text-xs font-bold text-white">2</span><h2 className="font-serif text-2xl">Where should we send it?</h2></div><div className="grid gap-3 sm:grid-cols-2"><div><label className="mb-1.5 block text-xs font-bold">House / flat number</label><input {...register('houseFlat')} className={fieldClass} placeholder="12B" />{errors.houseFlat && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.houseFlat.message}</p>}</div><div><label className="mb-1.5 block text-xs font-bold">Street / locality</label><input {...register('street')} className={fieldClass} placeholder="Rose Garden Road" />{errors.street && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.street.message}</p>}</div><div><label className="mb-1.5 block text-xs font-bold">Landmark</label><input {...register('landmark')} className={fieldClass} placeholder="Near the post office" />{errors.landmark && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.landmark.message}</p>}</div><div><label className="mb-1.5 block text-xs font-bold">City</label><input {...register('city')} className={fieldClass} placeholder="New Delhi" />{errors.city && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.city.message}</p>}</div><div><label className="mb-1.5 block text-xs font-bold">State</label><input {...register('state')} className={fieldClass} placeholder="Delhi" />{errors.state && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.state.message}</p>}</div><div><label className="mb-1.5 block text-xs font-bold">Pincode</label><input {...register('pincode')} className={fieldClass} placeholder="110001" inputMode="numeric" />{errors.pincode && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.pincode.message}</p>}</div></div><div className="mt-3"><label className="mb-1.5 block text-xs font-bold">Google Maps link <span className="font-normal text-[#0F1B3D]">(optional)</span></label><div className="relative"><MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0F1B3D]" /><input {...register('googleMapsLink')} className={`${fieldClass} pl-11`} placeholder="Paste your Google Maps URL here" /></div><p className="mt-1 text-[11px] text-[#0F1B3D]">Paste your Google Maps URL here for exact doorstep delivery location.</p>{errors.googleMapsLink && <p className="mt-1 text-xs text-[#FF3D8B]">{errors.googleMapsLink.message}</p>}</div></section><section><div className="mb-4 flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#0F1B3D] text-xs font-bold text-white">3</span><h2 className="font-serif text-2xl">Delivery & payment</h2></div><label className="mb-1.5 block text-xs font-bold">Special note / size / variant <span className="font-normal text-[#0F1B3D]">(optional)</span></label><textarea {...register('specialNote')} className="focus-ring min-h-[88px] w-full rounded-[14px] border border-[#0F1B3D]/10 bg-white/70 px-4 py-3 text-sm outline-none focus:border-[#FF3D8B]" placeholder="Size, preferred colour, or any custom instruction" /><div className="mt-5 grid gap-3 sm:grid-cols-2"><label className={`flex cursor-pointer gap-3 rounded-[18px] border p-4 transition ${deliveryType === 'standard' ? 'border-[#FF3D8B] bg-[#FFFFFF]' : 'border-[#0F1B3D]/10 bg-white/50'}`}><input type="radio" {...register('deliveryType')} value="standard" className="mt-1 accent-[#FF3D8B]" /><span><strong className="block text-sm">Standard delivery</strong><span className="mt-1 block text-xs leading-relaxed text-[#0F1B3D]">Free · normal service schedule</span></span></label><label className={`flex cursor-pointer gap-3 rounded-[18px] border p-4 transition ${deliveryType === 'express' ? 'border-[#FF3D8B] bg-[#FFFFFF]' : 'border-[#0F1B3D]/10 bg-white/50'}`}><input type="radio" {...register('deliveryType')} value="express" className="mt-1 accent-[#FF3D8B]" /><span><strong className="block text-sm">Urgent / express</strong><span className="mt-1 block text-xs leading-relaxed text-[#0F1B3D]">+ ₹50 · {storeConfig.delivery.expressNote}</span></span></label></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="flex cursor-pointer gap-3 rounded-[18px] border border-[#FF3D8B] bg-[#FFFFFF] p-4"><input type="radio" {...register('paymentMethod')} value="cod" className="mt-1 accent-[#FF3D8B]" /><span><strong className="block text-sm">Cash on delivery</strong><span className="mt-1 block text-xs text-[#0F1B3D]">Pay when your order arrives.</span></span></label><label className="flex cursor-pointer gap-3 rounded-[18px] border border-[#0F1B3D]/10 bg-white/50 p-4"><input type="radio" {...register('paymentMethod')} value="upi" className="mt-1 accent-[#FF3D8B]" /><span><strong className="block text-sm">UPI payment</strong><span className="mt-1 block text-xs text-[#0F1B3D]">Upload proof for manual verification.</span></span></label></div></section></div>{submitError && <p className="mt-5 rounded-[14px] bg-[#FFFFFF] px-4 py-3 text-xs leading-relaxed text-[#0F1B3D]">{submitError}</p>}<button disabled={isSubmitting} type="submit" className="focus-ring mt-8 flex w-full items-center justify-center gap-3 rounded-full bg-[#0F1B3D] px-6 py-4 text-xs font-extrabold uppercase tracking-[.13em] text-white transition hover:bg-[#FF3D8B] disabled:cursor-wait disabled:opacity-70">{isSubmitting ? 'Saving your order...' : 'Place order'} <ChevronRight size={16} /></button><p className="mt-3 flex items-center justify-center gap-2 text-center text-[11px] text-[#0F1B3D]"><ShieldCheck size={14} /> We only use your details to fulfil and support this order.</p></form><aside className="lg:sticky lg:top-32"><div className="rounded-[28px] bg-[#0F1B3D] p-5 text-[#FFFFFF] sm:p-7"><p className="eyebrow text-[#FF3D8B]">Your selection</p><div className="mt-5 flex gap-4"><div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[15px] bg-[#FFFFFF]"><Image src={product.imageUrl} alt={product.title} fill sizes="80px" className="object-cover" /></div><div><p className="font-serif text-xl leading-tight">{product.title}</p><p className="mt-2 text-xs text-[#FFFFFF]">{product.subcategory}</p><p className="mt-3 text-sm font-extrabold">{formatINR(itemTotal)}</p></div></div><div className="mt-7 space-y-3 border-t border-white/15 pt-5 text-sm text-[#FFFFFF]"><p className="flex justify-between"><span>Item price</span><span>{formatINR(itemTotal)}</span></p><p className="flex justify-between"><span>Delivery</span><span>{deliveryCharge ? formatINR(deliveryCharge) : 'Free'}</span></p><p className="flex justify-between border-t border-white/15 pt-3 text-lg font-extrabold text-white"><span>Total</span><span>{formatINR(total)}</span></p></div><div className="mt-7 rounded-[18px] bg-white/10 p-4 text-xs leading-relaxed text-[#FFFFFF]"><Smartphone size={16} className="mb-2 text-[#FF3D8B]" />WhatsApp support is available after order placement for delivery updates and questions.</div></div></aside></div></main></div>;
}
