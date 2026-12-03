'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Menu, MoveRight, Sparkles, X, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '@/lib/products';
import { ProductCard } from './product-card';
import { Catalog } from './catalog';
import { Footer, TrustBand } from './footer';
import { BrandLogo } from './brand-logo';
import { CategoryRail, CommerceStrip, LovedByEdit, ShopByMoment, SupportIsland } from './indian-commerce-ui';

export function HomePage({ products }: { products: Product[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const heroProduct = products.find((product) => product.slug === 'mens-pink-lavender-plain-hoodie-combo-pack-2') ?? products[0];
  const newProducts = products.filter((product) => product.isNew || product.badge === 'New').slice(0, 4);
  const winterProducts = products.filter((product) => /winter|ear|scarf|shrug/i.test(`${product.subcategory} ${product.title}`)).slice(0, 4);
  return <div className="studio-page">
    <header className="studio-header" data-reveal="header">
      <Link href="/" className="studio-logo focus-ring motion-link"><BrandLogo /></Link>
      <nav className="studio-nav"><a href="#new">New in</a><a href="#catalog">Shop all</a><a href="#about">About us</a></nav>
      <div className="studio-header__actions"><Link href="/track-order" className="studio-header__track">Track order <ArrowUpRight size={15} /></Link><a href="#catalog" data-cart-target data-motion-target className="studio-menu" aria-label="Open bag"><ShoppingBag size={18} /></a><button className="studio-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="homepage-mobile-menu" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button></div>
    </header>
    {menuOpen && <div id="homepage-mobile-menu" className="homepage-mobile-menu"><a href="#new" onClick={() => setMenuOpen(false)}>New in</a><a href="#catalog" onClick={() => setMenuOpen(false)}>Shop all</a><a href="#about" onClick={() => setMenuOpen(false)}>About us</a><Link href="/track-order" onClick={() => setMenuOpen(false)}>Track order</Link></div>}
    <CategoryRail />

    <main>
      <section className="studio-hero">
        <div className="studio-hero__copy" data-reveal="hero"><p className="studio-kicker"><Sparkles size={13} /> Indian fashion & lifestyle</p><h1>Everyday style,<br /><em>picked for you.</em></h1><p className="studio-hero__lede">Indian clothes, jewellery, accessories, and little lifestyle finds for workdays, weddings, and all the plans between.</p><a href="#catalog" className="studio-cta motion-link">Shop the edit <ArrowDownRight size={18} /></a><div className="hero-buying-note"><span>COD</span><span>UPI</span><span>Easy WhatsApp help</span></div></div>
        <div className="studio-hero__visual" data-reveal="hero-image" data-magnetic>{heroProduct && <div className="studio-hero__image studio-hero__image--hoodie"><Image src={heroProduct.imageUrl} alt={heroProduct.title} fill priority sizes="(max-width: 700px) 100vw, 52vw" className="studio-cover" /></div>}<div className="studio-hero__caption"><span>03 / 04</span><span>Winter soft spot</span></div></div>
      </section>

      <CommerceStrip />

      <section className="studio-intro" data-reveal="section"><p className="studio-kicker">TrendHood, founded by Soni Bala</p><p className="studio-intro__text">A little less noise.<br /><em>A lot more you.</em></p><div className="studio-intro__side">We look for the pieces that earn their place in your wardrobe: useful, joyful, and easy to reach for again.<br /><Link href="#about" className="motion-link">Our point of view <ArrowUpRight size={15} /></Link></div></section>

      <section id="new" className="studio-feature" data-reveal="section"><div className="studio-section-head"><div><span className="studio-index">01</span><h2>New <em>every week</em></h2></div><a href="#catalog" className="motion-link">View all <ArrowUpRight size={15} /></a></div><div className="studio-feature__grid">{newProducts.map((product) => <ProductCard key={product.id} product={product} featured />)}</div>{newProducts.length === 0 && <p className="catalog-empty">The next new arrivals are being selected. Check back soon.</p>}</section>

      <section className="studio-marquee" aria-label="TrendHood message"><div>Wear what makes you <em>feel good.</em> &nbsp; Wear what makes you <em>feel good.</em> &nbsp;</div></section>

      <section className="studio-feature studio-feature--warm" data-reveal="section"><div className="studio-section-head"><div><span className="studio-index">02</span><h2>Winter <em>soft spot</em></h2></div><span className="studio-note">Warm layers, small comforts</span></div><div className="studio-feature__grid">{winterProducts.map((product) => <ProductCard key={product.id} product={product} featured />)}</div>{winterProducts.length === 0 && <p className="catalog-empty">Winter finds will appear here when they are added.</p>}</section>

      <ShopByMoment products={products} />

      <section id="catalog" className="studio-catalog" data-reveal="section"><div className="studio-section-head"><div><span className="studio-index">05</span><h2>Shop the <em>full edit</em></h2></div><p className="studio-note">{products.length} pieces, carefully chosen</p></div><Catalog products={products} /></section>

      <LovedByEdit />

      <section id="about" className="studio-about" data-reveal="section"><div className="studio-about__number">04</div><div><p className="studio-kicker">A note from Soni</p><h2>Style should feel<br /><em>like coming home.</em></h2></div><div className="studio-about__copy"><p>TrendHood started with one simple idea: make it easier to find thoughtful, useful, beautiful things without making shopping feel like work.</p><Link href="/track-order" className="motion-link">Need help with an order? <MoveRight size={16} /></Link></div></section>
      <TrustBand />
    </main>
    <Footer />
    <SupportIsland />
  </div>;
}
