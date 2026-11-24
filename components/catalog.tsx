'use client';

import { useMemo, useState } from 'react';
import { Filter, SearchX, SlidersHorizontal } from 'lucide-react';
import { Product, categories } from '@/lib/products';
import { ProductCard } from './product-card';

export function Catalog({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [sort, setSort] = useState('featured');
  const [availability, setAvailability] = useState('all');

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesQuery = !normalized || [product.title, product.description, product.category, product.subcategory].join(' ').toLowerCase().includes(normalized);
      const matchesCategory = category === 'All' || product.category === category;
      const matchesAvailability = availability === 'all' || product.stockStatus === availability;
      return matchesQuery && matchesCategory && matchesAvailability;
    });
    return [...filtered].sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return Number(Boolean(b.badge)) - Number(Boolean(a.badge));
    });
  }, [availability, category, products, query, sort]);

  return <section id="catalog" className="scroll-mt-32 pb-24 pt-6 md:pt-10">
    <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="eyebrow mb-2">The full edit</p><h2 className="display text-4xl md:text-5xl">Find your next <i>favourite.</i></h2></div><p className="max-w-[310px] text-[13px] leading-relaxed text-[#776f68]">Everyday pieces, warm layers, and little details that make a look feel like yours.</p></div>
    <div className="mb-8 border-y border-black/10 py-3"><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="flex gap-2 overflow-x-auto pb-1">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`focus-ring whitespace-nowrap rounded-full px-4 py-2 text-[11px] font-extrabold transition ${category === item ? 'bg-[#262422] text-white' : 'border border-black/10 bg-white/50 text-[#776f68] hover:border-[#b85c45] hover:text-[#b85c45]'}`}>{item}</button>)}</div><div className="flex items-center gap-2 text-[11px]"><label className="relative flex min-w-[190px] items-center"><Filter size={14} className="absolute left-3 text-[#776f68]" /><span className="sr-only">Search this collection</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the edit" className="focus-ring h-9 w-full rounded-full border border-black/10 bg-white/50 pl-9 pr-3 outline-none placeholder:text-[#a69b91]" /></label><label className="relative"><span className="sr-only">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)} className="focus-ring h-9 rounded-full border border-black/10 bg-white/50 px-3 pr-8 text-[#625b54] outline-none"><option value="featured">Featured</option><option value="newest">Newest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label><label className="hidden relative md:block"><span className="sr-only">Filter availability</span><select value={availability} onChange={(event) => setAvailability(event.target.value)} className="focus-ring h-9 rounded-full border border-black/10 bg-white/50 px-3 pr-8 text-[#625b54] outline-none"><option value="all">All stock</option><option value="in_stock">In stock</option><option value="out_of_stock">Out of stock</option></select></label><SlidersHorizontal size={16} className="text-[#776f68] md:hidden" /></div></div></div>
    {visibleProducts.length > 0 ? <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="rounded-[24px] border border-dashed border-black/15 bg-white/40 py-20 text-center"><SearchX className="mx-auto mb-4 text-[#b85c45]" /><h3 className="font-serif text-2xl">No pieces found</h3><p className="mt-2 text-sm text-[#776f68]">Try another word or clear the filter.</p><button onClick={() => { setQuery(''); setCategory('All'); setAvailability('all'); }} className="mt-5 rounded-full bg-[#262422] px-5 py-3 text-xs font-bold text-white">Reset discovery</button></div>}
  </section>;
}
