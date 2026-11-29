'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Heart } from 'lucide-react';

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [selected, setSelected] = useState(0);
  return <div className="grid gap-3 sm:grid-cols-[.22fr_.78fr]"><div className="flex gap-3 overflow-x-auto sm:grid">{images.map((src, index) => <button type="button" key={src} onClick={() => setSelected(index)} aria-label={`View ${title} image ${index + 1}`} aria-pressed={selected === index} className={`relative aspect-[.8/1] min-w-[76px] overflow-hidden rounded-[18px] ${selected === index ? 'ring-2 ring-[#ff5400] ring-offset-2 ring-offset-[#fffaf6]' : ''}`}><Image src={src} alt={`${title}, view ${index + 1}`} fill sizes="130px" className="object-cover" /></button>)}</div><div className="relative aspect-[.9/1] overflow-hidden rounded-[30px] bg-[#e7ddd1] sm:aspect-[.86/1]"><Image src={images[selected]} alt={title} fill priority sizes="(max-width: 700px) 100vw, 55vw" className="object-cover" /></div></div>;
}

export function SaveProductButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(false);
  return <button type="button" aria-label={saved ? 'Remove saved product' : 'Save product'} aria-pressed={saved} onClick={() => { setSaved((value) => !value); const savedItems = JSON.parse(window.localStorage.getItem('trendhood-saved-products') ?? '[]') as string[]; const next = saved ? savedItems.filter((item) => item !== slug) : Array.from(new Set([...savedItems, slug])); window.localStorage.setItem('trendhood-saved-products', JSON.stringify(next)); }} className={`focus-ring grid h-[52px] w-[52px] place-items-center rounded-full border bg-white transition ${saved ? 'border-[#ff5400] text-[#ff5400]' : 'border-black/10 hover:border-[#ff5400] hover:text-[#ff5400]'}`}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>;
}
