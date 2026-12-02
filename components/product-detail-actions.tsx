'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Heart } from 'lucide-react';

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [selected, setSelected] = useState(0);
  return <div className="product-gallery-rail" aria-label={`${title} image gallery`}><div className="product-gallery-rail__track">{images.map((src, index) => <button type="button" key={src} onClick={() => setSelected(index)} aria-label={`View ${title} image ${index + 1}`} aria-pressed={selected === index} className={`product-gallery-rail__item ${selected === index ? 'is-selected' : ''}`}><Image src={src} alt={`${title}, view ${index + 1}`} fill priority={index === 0} sizes="(max-width: 700px) 82vw, 42vw" className="object-cover" /></button>)}</div><div className="mt-3 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[.13em] text-[#0F1B3D]"><span>Swipe left / right</span><span>{selected + 1} / {images.length}</span></div></div>;
}

export function SaveProductButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(false);
  return <button type="button" aria-label={saved ? 'Remove saved product' : 'Save product'} aria-pressed={saved} onClick={() => { setSaved((value) => !value); const savedItems = JSON.parse(window.localStorage.getItem('trendhood-saved-products') ?? '[]') as string[]; const next = saved ? savedItems.filter((item) => item !== slug) : Array.from(new Set([...savedItems, slug])); window.localStorage.setItem('trendhood-saved-products', JSON.stringify(next)); }} className={`focus-ring grid h-[52px] w-[52px] place-items-center rounded-full border bg-white transition ${saved ? 'border-[#FF3D8B] text-[#FF3D8B]' : 'border-[#0F1B3D]/10 hover:border-[#FF3D8B] hover:text-[#FF3D8B]'}`}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>;
}
