'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product, discountPercent } from '@/lib/products';
import { formatINR } from '@/lib/config';

export function ProductCard({ product, featured = false }: { product: Product; featured?: boolean }) {
  const discount = discountPercent(product);
  return (
    <motion.article layout whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="group min-w-0">
      <Link href={`/product/${product.slug}`} className="focus-ring block">
        <div className={`relative overflow-hidden rounded-[24px] bg-[#e7ddd1] ${featured ? 'aspect-[4/5]' : 'aspect-[0.88/1]'}`}>
          <Image src={product.imageUrl} alt={product.title} fill sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 240px" className="object-cover transition duration-700 group-hover:scale-[1.045]" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">{product.badge && <span className="rounded-full bg-[#fffdf9]/90 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#493d35] backdrop-blur">{product.badge}</span>}{product.stockStatus === 'out_of_stock' && <span className="rounded-full bg-[#262422]/90 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-white">Out of stock</span>}</div>
          <span className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-[#fffdf9]/90 text-[#262422] opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight size={17} /></span>
        </div>
      </Link>
      <div className="px-1 pt-3">
        <div className="flex items-start justify-between gap-3"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9c8f82]">{product.subcategory}</p><Link href={`/product/${product.slug}`} className="focus-ring line-clamp-1 font-serif text-[18px] leading-tight text-[#292624]">{product.title}</Link></div><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${product.stockStatus === 'in_stock' ? 'bg-[#7a956c]' : 'bg-[#b9afa5]'}`} title={product.stockStatus === 'in_stock' ? 'In stock' : 'Out of stock'} /> </div>
        <div className="mt-2 flex items-center justify-between"><div className="flex items-center gap-2"><span className="text-[15px] font-extrabold">{formatINR(product.price)}</span>{product.originalPrice && <><span className="text-[12px] text-[#a49b93] line-through">{formatINR(product.originalPrice)}</span><span className="text-[10px] font-extrabold text-[#b85c45]">-{discount}%</span></>}</div>{product.stockStatus === 'in_stock' && <Link href={`/checkout?product=${product.slug}`} onClick={(event) => event.stopPropagation()} aria-label={`Buy ${product.title} now`} className="focus-ring flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#b85c45] opacity-0 transition group-hover:opacity-100">Buy <ShoppingBag size={13} /></Link>}</div>
      </div>
    </motion.article>
  );
}
