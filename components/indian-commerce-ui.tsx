'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Banknote, ChevronRight, Heart, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { featuredCategories, Product } from '@/lib/products';
import { storeConfig } from '@/lib/config';

export function CommerceStrip() {
  const items = [
    { icon: Truck, title: 'Free standard delivery', note: 'Across India' },
    { icon: Banknote, title: 'COD available', note: 'Pay when it arrives' },
    { icon: ShieldCheck, title: 'UPI accepted', note: 'Manual verification' },
    { icon: MessageCircle, title: 'WhatsApp support', note: 'Real human replies' },
  ];
  return <section className="commerce-strip" aria-label="Shopping reassurance">{items.map(({ icon: Icon, title, note }) => <div key={title} className="commerce-strip__item"><span className="commerce-strip__icon"><Icon size={16} /></span><span><strong>{title}</strong><small>{note}</small></span></div>)}</section>;
}

export function CategoryRail() {
  return <section id="categories" className="category-rail" aria-label="Shop by category"><div className="category-rail__heading"><span className="studio-kicker">Start with your edit</span><span className="category-rail__hint">Swipe to explore <ChevronRight size={14} /></span></div><div className="category-rail__track">{featuredCategories.map((category) => <Link href={`/?category=${encodeURIComponent(category.category)}&subcategory=${encodeURIComponent(category.subcategory)}#catalog`} key={category.label} className="category-chip motion-link" data-magnetic><span className="category-chip__image"><Image src={category.imageUrl} alt={`${category.label} category`} fill sizes="72px" /></span><span><strong>{category.label}</strong><small>Shop the edit</small></span><ArrowUpRight size={15} /></Link>)}</div></section>;
}

export function ShopByMoment({ products }: { products: Product[] }) {
  const firstImage = products[0]?.imageUrl ?? '/category-placeholders/winter-finds.svg';
  const secondImage = products[1]?.imageUrl ?? '/category-placeholders/jewellery-edit.svg';
  const moments = [
    { title: 'Shaadi guest edit', note: 'Soft shine, easy drama', image: products.find((product) => product.category === 'Clothes')?.imageUrl ?? firstImage, tone: 'saffron' },
    { title: 'Everyday, elevated', note: 'Kurtis, layers & little joys', image: products.find((product) => product.subcategory === 'Kurtis')?.imageUrl ?? secondImage, tone: 'paper' },
  ];
  return <section className="moment-edit" data-reveal="section"><div className="studio-section-head"><div><span className="studio-index">04</span><h2>Shop by <em>moment</em></h2></div><span className="studio-note">Picked for real plans</span></div><div className="moment-edit__grid">{moments.map((moment) => <Link href="#catalog" className={`moment-card moment-card--${moment.tone} motion-link`} data-magnetic key={moment.title}><div className="moment-card__image"><Image src={moment.image} alt="" fill sizes="(max-width: 700px) 92vw, 45vw" /></div><div className="moment-card__copy"><span className="moment-card__eyebrow"><Sparkles size={13} /> TrendHood edit</span><h3>{moment.title}</h3><p>{moment.note}</p><span className="moment-card__cta">Explore picks <ArrowUpRight size={15} /></span></div></Link>)}</div></section>;
}

export function LovedByEdit() {
  return <section className="loved-edit" aria-label="Customer favourites"><div><span className="studio-kicker">A little social proof</span><h2>Already loved<br /><em>in the group chat.</em></h2></div><div className="loved-edit__right"><div className="loved-edit__faces" aria-hidden="true"><span>AN</span><span>RK</span><span>PS</span><span>+24</span></div><p>Everyday pieces, festive finds, and tiny upgrades people keep coming back for.</p><Link href="#catalog" className="motion-link">See customer favourites <ArrowUpRight size={15} /></Link></div></section>;
}

export function SupportIsland() {
  return <a className="support-island motion-link" href={storeConfig.support.whatsappHref} target="_blank" rel="noreferrer" aria-label="Chat with TrendHood on WhatsApp"><span className="support-island__icon"><MessageCircle size={18} /></span><span><strong>Need help choosing?</strong><small>Ask us on WhatsApp</small></span><Heart size={15} /></a>;
}
