'use client';

import Link from 'next/link';
import { Search, ShoppingBag, Menu, X, MapPin, ChevronDown, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { categories } from '@/lib/products';

export function SiteHeader({ query, onQueryChange }: { query?: string; onQueryChange?: (value: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  return (
    <>
      <div className="bg-[#262422] px-4 py-2 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#f8f5f0]">
        Free standard delivery across India · WhatsApp support available
      </div>
      <header className="sticky top-0 z-30 border-b border-black/10 bg-[#f8f5f0]/95 backdrop-blur-md">
        <div className="container flex h-[74px] items-center justify-between gap-4">
          <Link href="/" className="focus-ring flex shrink-0 items-center gap-2" aria-label="TrendHood home">
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#b85c45] font-serif text-xl text-[#fff8f0]">T</span>
            <span className="display text-[25px] leading-none">TrendHood</span>
          </Link>

          <div className="hidden flex-1 px-8 md:block">
            <label className="relative mx-auto block max-w-[430px]">
              <span className="sr-only">Search products</span>
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#776f68]" />
              <input value={query ?? ''} onChange={(event) => onQueryChange?.(event.target.value)} placeholder="Search kurtis, winter finds, jewellery..." className="focus-ring h-11 w-full rounded-full border border-black/10 bg-white/65 pl-11 pr-4 text-[13px] outline-none transition placeholder:text-[#9c948c] focus:border-[#b85c45]" />
            </label>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/track-order" className="focus-ring hidden items-center gap-2 rounded-full px-3 py-2 text-[12px] font-bold text-[#625b54] transition hover:bg-white sm:flex">
              <MapPin size={16} /> Track order
            </Link>
            <button aria-label="Open bag" className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/50 transition hover:border-[#b85c45] hover:text-[#b85c45]"><ShoppingBag size={18} /><span className="sr-only">Bag is empty</span></button>
            <button aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((open) => !open)} className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/50 md:hidden">
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <nav className="container hidden items-center justify-between border-t border-black/5 py-3 md:flex" aria-label="Main navigation">
          <div className="flex items-center gap-7 text-[12px] font-bold text-[#4f4943]">
            {categories.slice(1).map((category) => (
              <a key={category} href="#catalog" onClick={() => onQueryChange?.(category === 'All' ? '' : category)} className="focus-ring transition hover:text-[#b85c45]">{category}</a>
            ))}
            <button onClick={() => setCategoryOpen((open) => !open)} className="focus-ring flex items-center gap-1 transition hover:text-[#b85c45]">Seasonal <ChevronDown size={14} className={categoryOpen ? 'rotate-180 transition' : 'transition'} /></button>
          </div>
          <Link href="/admin" className="focus-ring flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#8a8178] transition hover:text-[#b85c45]">Owner studio <ArrowUpRight size={13} /></Link>
        </nav>

        {categoryOpen && <div className="hidden border-t border-black/5 bg-white/80 md:block"><div className="container flex gap-8 py-4 text-[12px] text-[#776f68]"><a href="#catalog" onClick={() => onQueryChange?.('Winter Ear Covers')} className="hover:text-[#b85c45]">Winter ear covers</a><a href="#catalog" onClick={() => onQueryChange?.('Seasonal Specials')} className="hover:text-[#b85c45]">Seasonal specials</a><a href="#catalog" onClick={() => onQueryChange?.('Kurtis')} className="hover:text-[#b85c45]">Kurtis</a><a href="#catalog" onClick={() => onQueryChange?.('Artificial Jewellery')} className="hover:text-[#b85c45]">Artificial jewellery</a></div></div>}
      </header>

      {menuOpen && <div className="fixed inset-x-0 top-[114px] z-20 border-b border-black/10 bg-[#f8f5f0] p-5 shadow-xl md:hidden"><div className="mb-5 relative"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#776f68]" /><input autoFocus value={query ?? ''} onChange={(event) => onQueryChange?.(event.target.value)} placeholder="Search the edit" className="h-12 w-full rounded-full border border-black/10 bg-white pl-11 pr-4 text-sm outline-none focus:border-[#b85c45]" /></div><div className="grid grid-cols-2 gap-2 text-sm font-bold">{categories.slice(1).map((category) => <a key={category} href="#catalog" onClick={() => setMenuOpen(false)} className="rounded-2xl bg-white px-4 py-3">{category}</a>)}<Link href="/track-order" onClick={() => setMenuOpen(false)} className="rounded-2xl bg-[#262422] px-4 py-3 text-white">Track order</Link></div></div>}
    </>
  );
}
