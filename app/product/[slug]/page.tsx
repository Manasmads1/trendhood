import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ShieldCheck, ShoppingBag } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Footer, TrustBand } from '@/components/footer';
import { SiteHeader } from '@/components/site-header';
import { customerCompareAtPrice, customerPrice, CUSTOMER_DISCOUNT_PERCENT } from '@/lib/pricing';
import { getStorefrontProduct } from '@/lib/storefront-products';
import { formatINR } from '@/lib/config';
import { ProductGallery, SaveProductButton } from '@/components/product-detail-actions';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await getStorefrontProduct(params.slug);
  if (!product) notFound();
  const visiblePrice = customerPrice(product);
  const compareAt = customerCompareAtPrice(product);
  const images = [product.imageUrl, ...(product.additionalImages ?? [])];
  return <div className="dark-canvas min-h-screen bg-[#0F1B3D] text-[#0F1B3D]"><SiteHeader /><main className="container py-10 md:py-16"><Link href="/#catalog" className="focus-ring mb-8 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.14em] text-[#0F1B3D] hover:text-[#FF3D8B]"><ArrowLeft size={14} /> Back to the edit</Link><div className="grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-start"><ProductGallery images={images} title={product.title} /><div className="lg:sticky lg:top-32"><div className="mb-5 flex items-center gap-2"><span className="eyebrow">{product.category}</span><span className="h-1 w-1 rounded-full bg-[#FF3D8B]" /><span className="text-[10px] font-bold uppercase tracking-[.14em] text-[#0F1B3D]">{product.subcategory}</span></div><h1 className="display max-w-[520px] text-5xl leading-[.95] sm:text-6xl">{product.title}</h1><div className="mt-5 flex items-center gap-3"><span className="text-2xl font-extrabold">{formatINR(visiblePrice)}</span><span className="text-sm text-[#0F1B3D] line-through">{formatINR(compareAt)}</span><span className="rounded-full bg-[#FFFFFF] px-2 py-1 text-[10px] font-extrabold text-[#0F1B3D]">-{CUSTOMER_DISCOUNT_PERCENT}% off</span></div><p className="mt-6 max-w-[470px] whitespace-pre-line text-[15px] leading-[1.8] text-[#0F1B3D]">{product.description}</p><div className="my-7 border-y border-[#0F1B3D]/10 py-5"><div className="flex items-center gap-3 text-sm font-bold">{product.stockStatus === 'in_stock' ? <><span className="grid h-7 w-7 place-items-center rounded-full bg-[#FFFFFF] text-[#0F1B3D]"><Check size={15} /></span> In stock and ready to order</> : <><span className="grid h-7 w-7 place-items-center rounded-full bg-[#FFFFFF] text-[#0F1B3D]">•</span> Currently out of stock</>}</div><p className="mt-2 pl-10 text-xs text-[#0F1B3D]">{product.stockStatus === 'in_stock' ? 'We will confirm serviceability and delivery details after checkout.' : 'This item cannot be purchased right now, but you can explore the rest of the edit.'}</p></div><div className="flex gap-3">{product.stockStatus === 'in_stock' ? <Link href={`/checkout?product=${product.slug}`} className="focus-ring flex flex-1 items-center justify-center gap-3 rounded-full bg-[#0F1B3D] px-6 py-4 text-xs font-extrabold uppercase tracking-[.13em] text-white transition hover:bg-[#FF3D8B]">Buy now <ShoppingBag size={16} /></Link> : <button disabled className="flex-1 cursor-not-allowed rounded-full bg-[#FFFFFF] px-6 py-4 text-xs font-extrabold uppercase tracking-[.13em] text-[#0F1B3D]">Out of stock</button>}<SaveProductButton slug={product.slug} /></div><div className="mt-7 grid gap-3 text-xs text-[#0F1B3D] sm:grid-cols-2"><div className="flex gap-2"><ShieldCheck size={16} className="shrink-0 text-[#FF3D8B]" /> Secure order processing</div><div className="flex gap-2"><ArrowRight size={16} className="shrink-0 text-[#FF3D8B]" /> Free standard delivery</div></div></div></div></main><TrustBand /><Footer /></div>;
}
