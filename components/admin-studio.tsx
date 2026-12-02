'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Check,
  ChevronRight,
  CircleDollarSign,
  Download,
  Edit3,
  LogOut,
  Package,
  Plus,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { categories, products as catalogue, type Category, type Product } from '@/lib/products';
import { formatINR } from '@/lib/config';
import { getSupabaseBrowser, supabaseBrowserConfigured } from '@/lib/supabase-browser';

type AdminOrder = {
  id: string;
  orderNumber?: string;
  name: string;
  item: string;
  amount: number;
  method: 'UPI' | 'COD';
  status: string;
  paymentStatus?: string;
  callingNumber?: string;
  whatsappNumber?: string;
  houseFlat?: string;
  street?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
  fullAddress?: string;
  googleMapsLink?: string;
  specialNote?: string;
  itemPrice?: number;
  deliveryCharge?: number;
  deliveryType?: string;
  productImage?: string;
  utrNumber?: string;
  createdAt?: string;
  tone: 'clay' | 'sage' | 'ink';
};

type ProductDraft = {
  title: string;
  slug: string;
  description: string;
  category: Category;
  subcategory: string;
  price: string;
  originalPrice: string;
  imageUrl: string;
  stockStatus: Product['stockStatus'];
};

const seedOrders: AdminOrder[] = [{
  id: 'sample-order', orderNumber: 'SAMPLE-0001', name: 'Sample', item: 'Sample product order', amount: 0,
  method: 'COD', status: 'Order received', paymentStatus: 'pending', callingNumber: '0000000000',
  whatsappNumber: '0000000000', fullAddress: 'Sample delivery address', specialNote: 'Preview example only — replace with a real customer order.',
  createdAt: '2026-12-01T00:00:00.000Z', tone: 'sage',
}];

const emptyDraft: ProductDraft = {
  title: '', slug: '', description: '', category: 'Clothes', subcategory: '', price: '', originalPrice: '', imageUrl: '', stockStatus: 'in_stock',
};

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function productToDraft(product: Product): ProductDraft {
  return {
    title: product.title,
    slug: product.slug,
    description: product.description,
    category: product.category,
    subcategory: product.subcategory,
    price: String(product.price / 100),
    originalPrice: product.originalPrice ? String(product.originalPrice / 100) : '',
    imageUrl: product.imageUrl,
    stockStatus: product.stockStatus,
  };
}

function toneClass(tone: AdminOrder['tone']) {
  return tone === 'clay' ? 'bg-[#FFFFFF] text-[#0F1B3D]' : tone === 'sage' ? 'bg-[#FFFFFF] text-[#0F1B3D]' : 'bg-[#FFFFFF] text-[#0F1B3D]';
}

export function AdminStudio() {
  const [productList, setProductList] = useState<Product[]>(catalogue);
  const [orders, setOrders] = useState<AdminOrder[]>(seedOrders);
  const [accessToken, setAccessToken] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [sharedMode, setSharedMode] = useState(false);
  const [loadingSharedData, setLoadingSharedData] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const token = data.session?.access_token ?? '';
      if (token) {
        setAccessToken(token);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const token = session?.access_token ?? '';
      setAccessToken(token);
      setSharedMode(false);
      if (token) setAccessToken(token);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    try {
      const savedProducts = window.localStorage.getItem('trendhood-admin-products');
      if (savedProducts) setProductList(JSON.parse(savedProducts));
      // Reset the browser-only preview queue so old fake orders cannot reappear.
      window.localStorage.removeItem('trendhood-admin-orders');
      setOrders(seedOrders);
    } catch {
      setNotice('Local admin storage is unavailable; changes will last for this session.');
    }
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    setLoadingSharedData(true);
    const headers = { Authorization: `Bearer ${accessToken}` };
    Promise.all([fetch('/api/admin/products', { headers }), fetch('/api/admin/orders', { headers })])
      .then(async ([productsResponse, ordersResponse]) => {
        if (!productsResponse.ok || !ordersResponse.ok) throw new Error((await productsResponse.json()).error ?? 'Could not load shared data.');
        const [productResult, orderResult] = await Promise.all([productsResponse.json(), ordersResponse.json()]);
        setProductList(productResult.products);
        setOrders(orderResult.orders);
        setSharedMode(true);
        setAuthError('');
        showNotice('Shared catalogue and orders loaded.');
      })
      .catch((error: Error) => { setSharedMode(false); setAuthError(error.message); })
      .finally(() => setLoadingSharedData(false));
  }, [accessToken]);

  useEffect(() => {
    if (sharedMode) return;
    window.localStorage.setItem('trendhood-admin-products', JSON.stringify(productList));
  }, [productList, sharedMode]);

  useEffect(() => {
    if (sharedMode) return;
    window.localStorage.setItem('trendhood-admin-orders', JSON.stringify(orders));
  }, [orders, sharedMode]);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase || !sharedMode || !accessToken) return;
    const refreshOrders = () => {
      fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${accessToken}` } }).then((response) => response.ok ? response.json() : null).then((result) => { if (result?.orders) setOrders(result.orders); }).catch(() => undefined);
    };
    const channel = supabase.channel('trendhood-admin-orders').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
      refreshOrders();
    }).subscribe();
    const poll = window.setInterval(refreshOrders, 15000);
    return () => { window.clearInterval(poll); void supabase.removeChannel(channel); };
  }, [accessToken, sharedMode]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const inStock = productList.filter((product) => product.stockStatus === 'in_stock').length;
  const filteredProducts = useMemo(() => productList.filter((product) => `${product.title} ${product.category} ${product.subcategory}`.toLowerCase().includes(productSearch.toLowerCase())), [productList, productSearch]);
  const filteredOrders = useMemo(() => orderFilter === 'All' ? orders : orders.filter((order) => order.status === orderFilter), [orderFilter, orders]);

  const showNotice = (message: string) => setNotice(message);

  const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    if (error) setAuthError(error.message);
    else { setAuthPassword(''); showNotice('Signed in to shared owner storage.'); }
  };

  const signOut = async () => {
    const supabase = getSupabaseBrowser();
    await supabase?.auth.signOut();
    setAccessToken('');
    setSharedMode(false);
    showNotice('Signed out. The studio is back in local preview mode.');
  };

  const openAddProduct = () => {
    setEditingProductId(null);
    setDraft(emptyDraft);
    document.getElementById('product-editor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const openEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setDraft(productToDraft(product));
    document.getElementById('product-editor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = draft.title.trim();
    const price = Math.round(Number(draft.price) * 100);
    if (!title || !draft.subcategory.trim() || !draft.imageUrl.trim() || !Number.isFinite(price) || price <= 0) {
      showNotice('Add a title, subcategory, image URL, and valid price first.');
      return;
    }
    const product: Product = {
      id: editingProductId ?? `th-admin-${Date.now()}`,
      title,
      slug: slugify(draft.slug || title),
      description: draft.description.trim() || `${title} from the TrendHood edit.`,
      category: draft.category,
      subcategory: draft.subcategory.trim(),
      price,
      originalPrice: draft.originalPrice ? Math.round(Number(draft.originalPrice) * 100) : undefined,
      imageUrl: draft.imageUrl.trim(),
      stockStatus: draft.stockStatus,
      createdAt: editingProductId ? productList.find((item) => item.id === editingProductId)?.createdAt ?? new Date().toISOString() : new Date().toISOString(),
    };
    if (sharedMode) {
      const response = await fetch(editingProductId ? `/api/admin/products/${editingProductId}` : '/api/admin/products', { method: editingProductId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }, body: JSON.stringify({ ...product, originalPrice: product.originalPrice ?? null }) });
      const result = await response.json();
      if (!response.ok) { showNotice(result.error ?? 'Could not save product.'); return; }
      setProductList((current) => editingProductId ? current.map((item) => item.id === editingProductId ? result.product : item) : [result.product, ...current]);
    } else {
      setProductList((current) => editingProductId ? current.map((item) => item.id === editingProductId ? { ...item, ...product } : item) : [product, ...current]);
    }
    setDraft(emptyDraft);
    setEditingProductId(null);
    showNotice(editingProductId ? 'Product updated for the storefront.' : 'Product added to the storefront.');
  };

  const deleteProduct = async (product: Product) => {
    if (!window.confirm(`Remove ${product.title} from the admin catalogue?`)) return;
    if (sharedMode) {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${accessToken}` } });
      if (!response.ok) { showNotice('Could not archive this product.'); return; }
    }
    setProductList((current) => current.filter((item) => item.id !== product.id));
    showNotice('Product archived from the storefront.');
  };

  const toggleStock = async (product: Product) => {
    const nextStockStatus = product.stockStatus === 'in_stock' ? 'out_of_stock' : 'in_stock';
    if (sharedMode) {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }, body: JSON.stringify({ stockStatus: nextStockStatus }) });
      if (!response.ok) { showNotice('Could not update stock status.'); return; }
    }
    setProductList((current) => current.map((item) => item.id === product.id ? { ...item, stockStatus: nextStockStatus } : item));
    showNotice(`${product.title} stock status updated.`);
  };

  const updateOrder = async (id: string, status: string, tone: AdminOrder['tone'], paymentStatus: string) => {
    if (sharedMode) {
      const response = await fetch('/api/admin/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }, body: JSON.stringify({ id, status, paymentStatus }) });
      const result = await response.json();
      if (!response.ok) { showNotice(result.error ?? 'Could not update order.'); return; }
      setOrders((current) => current.map((order) => order.id === id ? result.order : order));
      setEditingOrderId(null);
      showNotice('Order status updated across the store.');
      return;
    }
    setOrders((current) => current.map((order) => order.id === id ? { ...order, status, tone, paymentStatus } : order));
    setEditingOrderId(null);
    showNotice('Order status updated in this admin browser.');
  };

  const downloadOrders = () => {
    const csv = ['Order ID,Created At,Customer,Calling Number,WhatsApp Number,Item,Payment Method,Payment Status,Amount,Order Status,Address,Special Note', ...orders.map((order) => [order.orderNumber ?? order.id, order.createdAt ?? '', order.name, order.callingNumber ?? '', order.whatsappNumber ?? '', order.item, order.method, order.paymentStatus ?? '', order.amount / 100, order.status, order.fullAddress ?? '', order.specialNote ?? ''].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'trendhood-orders.csv';
    anchor.click();
    URL.revokeObjectURL(url);
    showNotice('Orders CSV downloaded.');
  };

  return <div className="admin-shell min-h-screen bg-[#0F1B3D]">
    <aside className="fixed inset-y-0 left-0 hidden w-[245px] border-r border-[#0F1B3D]/10 bg-[#0F1B3D] p-6 text-[#FFFFFF] lg:block">
      <Link href="/" className="focus-ring motion-link"><BrandLogo /></Link>
      <p className="mt-2 text-[10px] uppercase tracking-[.18em] text-[#FFFFFF]">Owner studio</p>
      <nav className="mt-12 grid gap-2 text-sm">
        <a className="rounded-[14px] bg-white/10 px-4 py-3 font-bold text-white" href="#overview">Overview</a>
        <a className="rounded-[14px] px-4 py-3 text-[#FFFFFF] hover:bg-white/10 hover:text-white" href="#products">Products</a>
        <a className="rounded-[14px] px-4 py-3 text-[#FFFFFF] hover:bg-white/10 hover:text-white" href="#orders">Orders</a>
        <button onClick={() => setSettingsOpen(true)} className="rounded-[14px] px-4 py-3 text-left text-[#FFFFFF] hover:bg-white/10 hover:text-white">Store settings</button>
      </nav>
      <div className="absolute inset-x-6 bottom-6 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3 text-xs text-[#FFFFFF]"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#FF3D8B] font-bold">SB</span><span>Soni Bala<br /><small className="text-[#FFFFFF]">Administrator</small></span></div>
        <button onClick={sharedMode ? signOut : () => showNotice('You are already in the owner studio preview.')} className="mt-5 flex items-center gap-2 text-xs text-[#FFFFFF]"><LogOut size={14} /> {sharedMode ? 'Log out' : 'Local preview'}</button>
      </div>
    </aside>

    <main className="lg:pl-[245px]">
      <header className="border-b border-[#0F1B3D]/10 bg-[#FFFFFF]/90 px-5 py-4 backdrop-blur md:px-10">
        <div className="flex items-center justify-between"><div><p className="eyebrow">Tuesday, 24 November 2026</p><h1 className="display mt-1 text-3xl">Good morning, Soni.</h1></div><div className="flex items-center gap-2"><Link href="/" className="hidden rounded-full border border-[#0F1B3D]/10 px-4 py-2 text-xs font-bold sm:block">View storefront</Link><button onClick={() => setSettingsOpen(true)} aria-label="Open settings" className="grid h-10 w-10 place-items-center rounded-full border border-[#0F1B3D]/10 bg-white"><Settings2 size={17} /></button></div></div>
      </header>

      <div id="overview" className="px-5 py-8 md:px-10 md:py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">Store pulse</p><h2 className="display mt-2 text-4xl">Everything in one place.</h2></div><p className="max-w-[320px] text-xs leading-relaxed text-[#0F1B3D]">{sharedMode ? 'You are editing the live catalogue and order queue. Changes are shared through Supabase.' : 'Sign in below for shared, authenticated persistence. Local preview mode keeps this studio usable while access is being configured.'}</p></div>
        {supabaseBrowserConfigured && !sharedMode && <form onSubmit={signIn} className="mb-8 grid gap-3 rounded-[20px] border border-[#FF3D8B]/25 bg-[#FFFFFF] p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><Field label="Owner email"><input type="email" required value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="owner@trendhood.in" /></Field><Field label="Password"><input type="password" required value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="Supabase Auth password" /></Field><button className="rounded-full bg-[#0F1B3D] px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em] text-white">Sign in to shared studio</button>{authError && <p className="text-xs text-[#0F1B3D] sm:col-span-3">{authError}</p>}</form>}
        {loadingSharedData && <p className="mb-5 rounded-full bg-[#FFFFFF] px-4 py-3 text-center text-xs font-bold text-[#0F1B3D]">Loading shared catalogue and orders…</p>}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Stat icon={ShoppingBag} label="Total products" value={String(productList.length)} detail="Across the edit" /><Stat icon={Package} label="In stock" value={String(inStock)} detail={`${productList.length - inStock} need attention`} accent="sage" /><Stat icon={CircleDollarSign} label="Open orders" value={String(orders.length)} detail="Orders in this browser" accent="clay" /><Stat icon={ShieldCheck} label="UPI to review" value={String(orders.filter((order) => order.method === 'UPI' && order.status.includes('submitted')).length)} detail="Manual verification needed" /></div>

        <div className="mt-8 grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
          <section id="orders" className="rounded-[24px] border border-[#0F1B3D]/10 bg-[#FFFFFF] p-5 sm:p-7"><div className="mb-6 flex items-center justify-between"><div><p className="eyebrow">Needs attention</p><h3 className="mt-1 font-serif text-2xl">Recent orders</h3></div><button onClick={() => document.getElementById('all-orders')?.scrollIntoView({ behavior: 'smooth' })} className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-[.1em] text-[#FF3D8B]">All orders <ChevronRight size={14} /></button></div><div className="mb-5 flex flex-wrap gap-2">{['All', 'Payment proof submitted', 'Shipped'].map((filter) => <button key={filter} onClick={() => setOrderFilter(filter)} className={`rounded-full px-3 py-2 text-[10px] font-extrabold uppercase tracking-[.1em] ${orderFilter === filter ? 'bg-[#0F1B3D] text-white' : 'border border-[#0F1B3D]/10 text-[#0F1B3D]'}`}>{filter === 'Payment proof submitted' ? 'Awaiting payment' : filter}</button>)}</div><div className="grid gap-2">{filteredOrders.slice(0, 3).map((order) => <OrderRow key={order.id} order={order} editing={editingOrderId === order.id} onEdit={() => setEditingOrderId(order.id)} onSave={updateOrder} />)}</div></section>

          <section id="products" className="rounded-[24px] bg-[#0F1B3D] p-5 text-[#FFFFFF] sm:p-7"><div className="flex items-start justify-between"><div><p className="eyebrow text-[#FF3D8B]">Quick actions</p><h3 className="mt-1 font-serif text-2xl">Keep the edit fresh.</h3></div><BarChart3 className="text-[#FF3D8B]" /></div><div className="mt-8 grid gap-3"><button onClick={openAddProduct} className="flex items-center justify-between rounded-[16px] bg-[#FF3D8B] px-4 py-4 text-left text-xs font-extrabold uppercase tracking-[.1em] text-white transition hover:bg-[#FF3D8B]"><span className="flex items-center gap-2"><Plus size={16} /> Add product</span><ChevronRight size={15} /></button><button onClick={downloadOrders} className="flex items-center justify-between rounded-[16px] bg-white/10 px-4 py-4 text-left text-xs font-extrabold uppercase tracking-[.1em] text-white"><span className="flex items-center gap-2"><Download size={16} /> Download orders</span><ChevronRight size={15} /></button><button onClick={() => setSettingsOpen(true)} className="flex items-center justify-between rounded-[16px] bg-white/10 px-4 py-4 text-left text-xs font-extrabold uppercase tracking-[.1em] text-white"><span className="flex items-center gap-2"><Truck size={16} /> Delivery settings</span><ChevronRight size={15} /></button></div><div className="mt-9 border-t border-white/10 pt-5 text-xs leading-relaxed text-[#FFFFFF]">Edit products, update stock, change order statuses, and download a CSV directly from this owner studio.</div></section>
        </div>

        <section id="product-editor" className="mt-5 rounded-[24px] border border-[#0F1B3D]/10 bg-[#FFFFFF] p-5 sm:p-7"><div className="mb-6 flex items-center justify-between"><div><p className="eyebrow">{editingProductId ? 'Edit product' : 'New product'}</p><h3 className="mt-1 font-serif text-2xl">{editingProductId ? 'Shape the listing.' : 'Add to the edit.'}</h3></div>{editingProductId && <button onClick={() => { setEditingProductId(null); setDraft(emptyDraft); }} className="flex items-center gap-1 text-xs font-bold text-[#0F1B3D]"><X size={14} /> Cancel</button>}</div><form onSubmit={saveProduct} className="grid gap-4 md:grid-cols-2"><Field label="Product title"><input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value, slug: draft.slug || slugify(event.target.value) })} placeholder="e.g. Gulabi cotton saree" /></Field><Field label="Slug"><input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: slugify(event.target.value) })} placeholder="gulabi-cotton-saree" /></Field><Field label="Category"><select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value as Category })}>{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select></Field><Field label="Subcategory"><input value={draft.subcategory} onChange={(event) => setDraft({ ...draft, subcategory: event.target.value })} placeholder="Kurtis, earrings, winter wear..." /></Field><Field label="Selling price (₹)"><input type="number" min="1" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="1299" /></Field><Field label="Original price (₹), optional"><input type="number" min="1" value={draft.originalPrice} onChange={(event) => setDraft({ ...draft, originalPrice: event.target.value })} placeholder="1699" /></Field><Field label="Image URL"><input value={draft.imageUrl} onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })} placeholder="https://images.unsplash.com/..." /></Field><Field label="Stock"><select value={draft.stockStatus} onChange={(event) => setDraft({ ...draft, stockStatus: event.target.value as Product['stockStatus'] })}><option value="in_stock">In stock</option><option value="out_of_stock">Out of stock</option></select></Field><Field label="Description" wide><textarea rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="A short, useful product description" /></Field><div className="md:col-span-2"><button className="inline-flex items-center gap-2 rounded-full bg-[#0F1B3D] px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em] text-white"><Save size={15} /> {editingProductId ? 'Save product' : 'Add product'}</button></div></form></section>

        <section className="mt-5 rounded-[24px] border border-[#0F1B3D]/10 bg-[#FFFFFF] p-5 sm:p-7"><div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="eyebrow">Catalogue management</p><h3 className="mt-1 font-serif text-2xl">Edit what shoppers see.</h3></div><label className="relative flex items-center"><Search size={15} className="absolute left-3 text-[#0F1B3D]" /><input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} className="rounded-full border border-[#0F1B3D]/10 bg-white py-2 pl-9 pr-4 text-xs outline-none focus:border-[#FF3D8B]" placeholder="Search products" /></label></div><div className="grid gap-2">{filteredProducts.map((product) => <div key={product.id} className="grid gap-3 rounded-[18px] border border-[#0F1B3D]/8 bg-white/60 p-4 sm:grid-cols-[1fr_auto_auto] sm:items-center"><div><p className="text-sm font-bold">{product.title}</p><p className="mt-1 text-[11px] text-[#0F1B3D]">{product.category} · {formatINR(product.price)} · {product.stockStatus === 'in_stock' ? `${product.stockQuantity ?? 10} in stock` : 'Out of stock'}</p></div><button onClick={() => toggleStock(product)} className={`rounded-full px-3 py-2 text-[10px] font-extrabold uppercase tracking-[.08em] ${product.stockStatus === 'in_stock' ? 'bg-[#FFFFFF] text-[#0F1B3D]' : 'bg-[#FFFFFF] text-[#0F1B3D]'}`}>{product.stockStatus === 'in_stock' ? 'Mark sold out' : 'Restock'}</button><div className="flex gap-2"><button aria-label={`Edit ${product.title}`} onClick={() => openEditProduct(product)} className="grid h-9 w-9 place-items-center rounded-full border border-[#0F1B3D]/10 hover:border-[#FF3D8B] hover:text-[#FF3D8B]"><Edit3 size={15} /></button><button aria-label={`Delete ${product.title}`} onClick={() => deleteProduct(product)} className="grid h-9 w-9 place-items-center rounded-full border border-[#0F1B3D]/10 hover:border-[#0F1B3D] hover:text-[#0F1B3D]"><Trash2 size={15} /></button></div></div>)}</div></section>

        <section id="all-orders" className="mt-5 rounded-[24px] border border-[#0F1B3D]/10 bg-[#FFFFFF] p-5 sm:p-7"><div className="mb-6 flex items-center justify-between"><div><p className="eyebrow">Order management</p><h3 className="mt-1 font-serif text-2xl">Review and move orders forward.</h3></div><span className="text-xs text-[#0F1B3D]">{filteredOrders.length} shown</span></div><div className="grid gap-2">{filteredOrders.map((order) => <OrderRow key={order.id} order={order} editing={editingOrderId === order.id} onEdit={() => setEditingOrderId(order.id)} onSave={updateOrder} />)}</div></section>

        <section id="settings" className="mt-5 rounded-[24px] border border-dashed border-[#0F1B3D]/15 bg-[#FFFFFF]/45 p-5 sm:p-7"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="eyebrow">Configuration checkpoint</p><h3 className="mt-1 font-serif text-2xl">Connect your store settings once.</h3><p className="mt-2 max-w-[600px] text-sm leading-relaxed text-[#0F1B3D]">UPI ID, QR image, shipping fees, support numbers, and policy text remain centralized in <code className="rounded bg-white/70 px-1.5 py-0.5 text-xs">lib/config.ts</code> until the database settings table is connected.</p></div><button onClick={() => setSettingsOpen(true)} className="flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#0F1B3D]/15 px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em]">Open settings <ChevronRight size={14} /></button></div></section>
      </div>
    </main>

    {settingsOpen && <div className="fixed inset-0 z-[100] grid place-items-center bg-[#0F1B3D]/55 p-5" role="dialog" aria-modal="true" aria-label="Store settings"><div className="w-full max-w-lg rounded-[24px] bg-[#FFFFFF] p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="eyebrow">Store settings</p><h3 className="mt-1 font-serif text-3xl">Useful defaults.</h3></div><button onClick={() => setSettingsOpen(false)} aria-label="Close settings" className="grid h-9 w-9 place-items-center rounded-full border border-[#0F1B3D]/10"><X size={16} /></button></div><div className="mt-6 grid gap-3 text-sm"><div className="flex items-center justify-between rounded-2xl bg-[#FFFFFF]/50 p-4"><span>Standard delivery</span><strong>Free</strong></div><div className="flex items-center justify-between rounded-2xl bg-[#FFFFFF]/50 p-4"><span>Express delivery</span><strong>₹50</strong></div><div className="flex items-center justify-between rounded-2xl bg-[#FFFFFF]/50 p-4"><span>Payment methods</span><strong>COD + UPI</strong></div></div><p className="mt-5 text-xs leading-relaxed text-[#0F1B3D]">These values are currently read from <code>lib/config.ts</code>. The modal is wired so the control is no longer inert; shared settings editing can be connected when Supabase settings credentials are configured.</p><button onClick={() => { setSettingsOpen(false); showNotice('Settings are currently managed in lib/config.ts.'); }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F1B3D] px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em] text-white"><Check size={15} /> Done</button></div></div>}
    {notice && <div className="fixed bottom-5 right-5 z-[110] max-w-sm rounded-2xl bg-[#0F1B3D] px-4 py-3 text-xs font-bold text-white shadow-xl" role="status">{notice}</div>}
  </div>;
}

function Field({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <label className={`grid gap-2 text-[10px] font-extrabold uppercase tracking-[.1em] text-[#0F1B3D] ${wide ? 'md:col-span-2' : ''}`}>{label}<span className="text-sm font-normal normal-case tracking-normal text-[#0F1B3D]">{children}</span></label>;
}

function OrderRow({ order, editing, onEdit, onSave }: { order: AdminOrder; editing: boolean; onEdit: () => void; onSave: (id: string, status: string, tone: AdminOrder['tone'], paymentStatus: string) => void }) {
  const [status, setStatus] = useState(order.status);
  const [tone, setTone] = useState(order.tone);
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus ?? 'pending');
  return <div className="grid gap-3 rounded-[18px] border border-[#0F1B3D]/8 bg-[#FFFFFF]/70 p-4 sm:grid-cols-[1.1fr_1.5fr_auto] sm:items-center"><div><p className="text-xs font-extrabold">{order.orderNumber ?? order.id}</p><p className="mt-1 text-[11px] text-[#0F1B3D]">{order.name}{order.createdAt ? ` · ${new Date(order.createdAt).toLocaleString('en-IN')}` : ''}</p><p className="mt-1 text-[11px] text-[#0F1B3D]">{order.callingNumber ?? 'No phone'} · {order.fullAddress ?? 'Address unavailable'}</p><p className="mt-1 text-[11px] text-[#0F1B3D]">Billing/delivery: {order.houseFlat}, {order.street}, {order.landmark}, {order.city}, {order.state} · {order.pincode}</p>{order.googleMapsLink && <a href={order.googleMapsLink} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[11px] font-bold text-[#FF3D8B]">Open customer map pin</a>}</div><div><p className="text-sm font-bold">{order.item}</p><p className="mt-1 text-[11px] text-[#0F1B3D]">{order.method} · {order.paymentStatus ?? 'Payment pending'} · {formatINR(order.amount)}</p><p className="mt-1 text-[11px] text-[#0F1B3D]">{order.specialNote || 'No customer note'}</p><p className="mt-1 text-[11px] text-[#0F1B3D]">{order.deliveryType ? `${order.deliveryType} delivery` : 'Delivery'} · Item {formatINR(order.itemPrice ?? order.amount)} · Delivery {formatINR(order.deliveryCharge ?? 0)}{order.utrNumber ? ` · UTR ${order.utrNumber}` : ''}</p></div><div className="flex flex-wrap items-center gap-2 sm:justify-end">{editing ? <><select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-full border border-[#0F1B3D]/10 bg-white px-3 py-2 text-[10px] font-bold"><option>Payment proof submitted</option><option>Payment verified</option><option>Order received</option><option>Booked on Meesho</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select><select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="rounded-full border border-[#0F1B3D]/10 bg-white px-3 py-2 text-[10px] font-bold"><option value="pending">Payment pending</option><option value="awaiting_screenshot">Awaiting screenshot</option><option value="proof_submitted">Proof submitted</option><option value="verified">Payment verified</option><option value="rejected">Payment rejected</option></select><select value={tone} onChange={(event) => setTone(event.target.value as AdminOrder['tone'])} className="rounded-full border border-[#0F1B3D]/10 bg-white px-3 py-2 text-[10px] font-bold"><option value="clay">Attention</option><option value="sage">Positive</option><option value="ink">Neutral</option></select><button onClick={() => onSave(order.id, status, tone, paymentStatus)} className="grid h-9 w-9 place-items-center rounded-full bg-[#0F1B3D] text-white" aria-label="Save order"><Save size={14} /></button></> : <><span className={`w-fit rounded-full px-3 py-1 text-[10px] font-bold ${toneClass(order.tone)}`}>{order.status}</span><button onClick={onEdit} className="grid h-8 w-8 place-items-center rounded-full border border-[#0F1B3D]/10 hover:border-[#FF3D8B] hover:text-[#FF3D8B]" aria-label={`Edit ${order.orderNumber ?? order.id}`}><Edit3 size={14} /></button></>}</div></div>;
}

function Stat({ icon: Icon, label, value, detail, accent = 'terracotta' }: { icon: typeof Package; label: string; value: string; detail: string; accent?: string }) {
  const iconClass = accent === 'sage' ? 'bg-[#FFFFFF] text-[#0F1B3D]' : accent === 'clay' ? 'bg-[#FFFFFF] text-[#0F1B3D]' : 'bg-[#FFFFFF] text-[#0F1B3D]';
  return <div className="rounded-[20px] border border-[#0F1B3D]/10 bg-[#FFFFFF] p-5"><div className={`grid h-9 w-9 place-items-center rounded-full ${iconClass}`}><Icon size={17} /></div><p className="mt-5 text-[11px] font-bold uppercase tracking-[.13em] text-[#0F1B3D]">{label}</p><p className="mt-1 font-serif text-4xl">{value}</p><p className="mt-1 text-xs text-[#0F1B3D]">{detail}</p></div>;
}
