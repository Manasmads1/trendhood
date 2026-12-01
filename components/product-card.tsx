'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product } from '@/lib/products';
import { formatINR } from '@/lib/config';
import { customerCompareAtPrice, customerPrice, CUSTOMER_DISCOUNT_PERCENT } from '@/lib/pricing';

export function ProductCard({ product, featured = false }: { product: Product; featured?: boolean }) {
  const visiblePrice = customerPrice(product);
  const compareAt = customerCompareAtPrice(product);
  return (
    <motion.article layout layoutId={`product-card-${product.id}`} data-reveal="card" whileHover={{ y: -6 }} whileTap={{ scale: [1, 0.975, 1.018, 1] }} transition={{ layout: { duration: 0.55, ease: [0.22, 0.8, 0.24, 1] }, y: { duration: 0.65, ease: [0.22, 0.8, 0.24, 1] }, scale: { duration: 0.34, times: [0, .35, .68, 1], ease: [0.22, 0.8, 0.24, 1] } }} className={`studio-card ${featured ? 'studio-card--featured' : ''}`}>
      <Link href={`/product/${product.slug}`} className="studio-card__image-link focus-ring motion-link" data-magnetic>
        <div className="studio-card__image-wrap">
          <Image src={product.imageUrl} alt={product.title} fill sizes="(max-width: 700px) 100vw, 33vw" className="studio-card__image" />
          <div className="studio-card__topline"><span>{product.isNew ? 'New' : product.badge ?? 'Edit'}</span><span>{product.stockStatus === 'in_stock' ? 'Available' : 'Sold out'}</span></div>
          <span className="studio-card__arrow"><ArrowUpRight size={22} strokeWidth={1.5} /></span>
        </div>
      </Link>
      <div className="studio-card__meta">
        <span className="studio-card__category">{product.subcategory}</span>
        <Link href={`/product/${product.slug}`} className="studio-card__title focus-ring motion-link">{product.title}</Link>
        <div className="studio-card__price-row">
          <span className="studio-card__price">{formatINR(visiblePrice)}</span>
          <span className="studio-card__original">{formatINR(compareAt)}</span><span className="studio-card__discount">-{CUSTOMER_DISCOUNT_PERCENT}% off</span>
        </div>
        {product.stockStatus === 'in_stock' ? <Link href={`/checkout?product=${product.slug}`} data-arc-source className="studio-card__buy focus-ring motion-link"><span>Buy now</span><ShoppingBag size={16} strokeWidth={1.5} /></Link> : <span className="studio-card__sold">Currently unavailable</span>}
      </div>
    </motion.article>
  );
}
