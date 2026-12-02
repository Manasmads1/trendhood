'use client';

import Link from 'next/link';
import { Search, ShoppingBag, Menu, X, MapPin, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { categories } from '@/lib/products';
import { BrandLogo } from './brand-logo';

export function SiteHeader({ query, onQueryChange }: { query?: string; onQueryChange?: (value: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  return (
    <>
      <div className="bg-[#0F1B3D] px-4 py-2 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFFFFF]">
        Free standard delivery across India · WhatsApp support available
      </div>
      <header className="sticky top-0 z-30 border-b border-[#0F1B3D]/10 bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="container flex h-[74px] items-center justify-between gap-4">
          <Link href="/" className="focus-ring motion-link flex shrink-0 items-center gap-2" aria-label="TrendHood home">
            <BrandLogo />
          </Link>

          <div className="hidden flex-1 px-8 md:block">
            <label className="relative mx-auto block max-w-[430px]">
              <span className="sr-only">Search products</span>
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0F1B3D]" />
              <input value={query ?? ''} onChange={(event) => onQueryChange?.(event.target.value)} placeholder="Search kurtis, winter finds, jewellery..." className="focus-ring h-11 w-full rounded-full border border-[#0F1B3D]/10 bg-white/65 pl-11 pr-4 text-[13px] outline-none transition placeholder:text-[#0F1B3D] focus:border-[#FF3D8B]" />
            </label>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/track-order" className="focus-ring motion-link hidden items-center gap-2 rounded-full px-3 py-2 text-[12px] font-bold text-[#0F1B3D] transition hover:bg-white sm:flex">
              <MapPin size={16} /> Track order
            </Link>
            <Link href="/#catalog" aria-label="Open shopping edit" data-motion-target data-cart-target className="focus-ring motion-bag grid h-10 w-10 place-items-center rounded-full border border-[#0F1B3D]/10 bg-white/50 transition hover:border-[#FF3D8B] hover:text-[#FF3D8B]"><ShoppingBag size={18} /><span className="sr-only">Open shopping edit</span></Link>
            <button aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((open) => !open)} className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-[#0F1B3D]/10 bg-white/50 md:hidden">
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <nav className="container hidden items-center justify-between border-t border-[#0F1B3D]/5 py-3 md:flex" aria-label="Main navigation">
          <div className="flex items-center gap-7 text-[12px] font-bold text-[#0F1B3D]">
            {categories.slice(1).map((category) => (
              <Link key={category} href={`/?category=${encodeURIComponent(category)}#catalog`} className="focus-ring motion-link transition hover:text-[#FF3D8B]">{category}</Link>
            ))}
            <button onClick={() => setCategoryOpen((open) => !open)} className="focus-ring flex items-center gap-1 transition hover:text-[#FF3D8B]">Seasonal <ChevronDown size={14} className={categoryOpen ? 'rotate-180 transition' : 'transition'} /></button>
          </div>
        </nav>

        {categoryOpen && <div className="hidden border-t border-[#0F1B3D]/5 bg-white/80 md:block"><div className="container flex gap-8 py-4 text-[12px] text-[#0F1B3D]"><Link href="/?category=Trending%20Wears&subcategory=Winter%20Wear#catalog" className="hover:text-[#FF3D8B]">Winter finds</Link><Link href="/?category=Trending%20Wears&subcategory=Seasonal%20Specials#catalog" className="hover:text-[#FF3D8B]">Seasonal specials</Link><Link href="/?category=Clothes&subcategory=Kurtis#catalog" className="hover:text-[#FF3D8B]">Kurtis</Link><Link href="/?category=Jewellery&subcategory=Artificial%20Jewellery#catalog" className="hover:text-[#FF3D8B]">Artificial jewellery</Link></div></div>}
      </header>

      {menuOpen && <div className="fixed inset-x-0 top-[114px] z-20 border-b border-[#0F1B3D]/10 bg-[#FFFFFF] p-5 shadow-xl md:hidden"><div className="mb-5 relative"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0F1B3D]" /><input autoFocus value={query ?? ''} onChange={(event) => onQueryChange?.(event.target.value)} placeholder="Search the edit" className="h-12 w-full rounded-full border border-[#0F1B3D]/10 bg-white pl-11 pr-4 text-sm outline-none focus:border-[#FF3D8B]" /></div><div className="grid grid-cols-2 gap-2 text-sm font-bold">{categories.slice(1).map((category) => <Link key={category} href={`/?category=${encodeURIComponent(category)}#catalog`} onClick={() => setMenuOpen(false)} className="rounded-2xl bg-white px-4 py-3">{category}</Link>)}<Link href="/track-order" onClick={() => setMenuOpen(false)} className="rounded-2xl bg-[#0F1B3D] px-4 py-3 text-white">Track order</Link></div></div>}
    </>
  );
}
