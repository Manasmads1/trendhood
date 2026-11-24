'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Product, categories } from '@/lib/products';
import { ProductCard } from './product-card';

export function Catalog({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [sort, setSort] = useState('featured');
  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products.filter((product) => {
      const text = `${product.title} ${product.description} ${product.category} ${product.subcategory}`.toLowerCase();
      return (!normalized || text.includes(normalized)) && (category === 'All' || product.category === category);
    }).sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'newest' ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() : Number(Boolean(b.badge)) - Number(Boolean(a.badge)));
  }, [category, products, query, sort]);

  return <div className="catalog-shell"><div className="catalog-toolbar"><div className="catalog-filters">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`catalog-filter focus-ring ${category === item ? 'is-active' : ''}`}>{item}</button>)}</div><div className="catalog-tools"><label className="catalog-search"><Search size={15} /><span className="sr-only">Search products</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the edit" /></label><label className="catalog-sort"><SlidersHorizontal size={15} /><span className="sr-only">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price low</option><option value="price-high">Price high</option></select></label></div></div><div className="catalog-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>{visibleProducts.length === 0 && <div className="catalog-empty">Nothing found. Try another search.</div>}</div>;
}
