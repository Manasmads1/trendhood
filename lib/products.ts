export type Category = 'Clothes' | 'Trending Wears' | 'Accessories' | 'Jewellery' | 'Electronics';

export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: Category;
  subcategory: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  additionalImages?: string[];
  stockStatus: 'in_stock' | 'out_of_stock';
  createdAt: string;
  badge?: string;
  isNew?: boolean;
};

const image = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

export const products: Product[] = [
  { id: 'th-001', title: 'Saanjh Printed Kurti', slug: 'saanjh-printed-kurti', description: 'A soft everyday kurti with a hand-block inspired floral rhythm, finished for easy movement and repeat wear.', category: 'Clothes', subcategory: 'Kurtis', price: 129900, originalPrice: 169900, imageUrl: image('photo-1594633312681-425c7b97ccd1'), additionalImages: [image('photo-1551488831-00ddcb6c6bd3')], stockStatus: 'in_stock', createdAt: '2026-11-21T10:30:00+05:30', badge: 'Bestseller' },
  { id: 'th-002', title: 'Gulabi Cotton Saree', slug: 'gulabi-cotton-saree', description: 'An airy cotton saree in a soft rose tone with a restrained border for festive mornings and family dinners.', category: 'Clothes', subcategory: 'Sarees', price: 189900, originalPrice: 229900, imageUrl: image('photo-1610030469983-98e550d6193c'), stockStatus: 'in_stock', createdAt: '2026-11-20T09:15:00+05:30', badge: 'Festive edit' },
  { id: 'th-003', title: 'Noor Embroidered Suit Set', slug: 'noor-embroidered-suit-set', description: 'An easy three-piece ethnic set with delicate embroidery and a calm, wearable palette.', category: 'Clothes', subcategory: 'Ethnic Suits', price: 249900, originalPrice: 299900, imageUrl: image('photo-1529139574466-a303027c1d8b'), stockStatus: 'in_stock', createdAt: '2026-11-18T11:00:00+05:30', isNew: true },
  { id: 'th-004', title: 'Sia Quilted Overshirt', slug: 'sia-quilted-overshirt', description: 'A light quilted layer for early winter, made to sit over kurtis, tees, and dresses.', category: 'Clothes', subcategory: 'Winter Wear', price: 199900, originalPrice: 239900, imageUrl: image('photo-1620799140408-edc6dcb6d633'), stockStatus: 'in_stock', createdAt: '2026-11-17T14:20:00+05:30', badge: 'Winter pick' },
  { id: 'th-005', title: 'Everyday Linen Co-ord', slug: 'everyday-linen-co-ord', description: 'A relaxed linen-inspired co-ord with a neat silhouette for workdays, errands, and slow Sundays.', category: 'Clothes', subcategory: 'Casual Wear', price: 219900, originalPrice: 259900, imageUrl: image('photo-1551488831-00ddcb6c6bd3'), stockStatus: 'in_stock', createdAt: '2026-11-16T16:45:00+05:30' },
  { id: 'th-006', title: 'Cozy Loop Ear Covers', slug: 'cozy-loop-ear-covers', description: 'Plush, foldable ear covers in a warm neutral finish for commutes and cold morning walks.', category: 'Trending Wears', subcategory: 'Winter Ear Covers', price: 79900, originalPrice: 99900, imageUrl: image('photo-1511499767150-a48a237f0083'), stockStatus: 'in_stock', createdAt: '2026-11-15T08:00:00+05:30', badge: 'Trending' },
  { id: 'th-007', title: 'Furry Cloud Ear Muffs', slug: 'furry-cloud-ear-muffs', description: 'A little cloud for your ears: soft faux-fur muffs with a flexible band and playful volume.', category: 'Trending Wears', subcategory: 'Winter Ear Covers', price: 89900, imageUrl: image('photo-1541101767792-f9b2b1c4f127'), stockStatus: 'in_stock', createdAt: '2026-11-14T10:10:00+05:30' },
  { id: 'th-008', title: 'Mitti Wool Scarf', slug: 'mitti-wool-scarf', description: 'A generous, brushed scarf in earthy ochre with a soft fringe and an easy drape.', category: 'Trending Wears', subcategory: 'Seasonal Specials', price: 109900, originalPrice: 139900, imageUrl: image('photo-1523779917675-b6ed3a42a561'), stockStatus: 'in_stock', createdAt: '2026-11-12T12:00:00+05:30', badge: 'Seasonal' },
  { id: 'th-009', title: 'Mogra Mini Tote', slug: 'mogra-mini-tote', description: 'A structured mini tote with a clean handle and enough room for your daily essentials.', category: 'Accessories', subcategory: 'Handbags', price: 159900, originalPrice: 199900, imageUrl: image('photo-1553062407-98eeb64c6a62'), stockStatus: 'in_stock', createdAt: '2026-11-11T15:40:00+05:30', badge: 'Bestseller' },
  { id: 'th-010', title: 'Dune Soft Wallet', slug: 'dune-soft-wallet', description: 'A compact, softly structured wallet with considered pockets and a snap closure.', category: 'Accessories', subcategory: 'Wallets', price: 69900, originalPrice: 89900, imageUrl: image('photo-1627123424574-724758594e93'), stockStatus: 'in_stock', createdAt: '2026-11-09T09:40:00+05:30' },
  { id: 'th-011', title: 'Marigold Claw Set', slug: 'marigold-claw-set', description: 'Three easy hair claws in marigold, cocoa, and ivory for quick styling on busy days.', category: 'Accessories', subcategory: 'Hair Accessories', price: 49900, imageUrl: image('photo-1522337360788-8b13dee7a37e'), stockStatus: 'in_stock', createdAt: '2026-11-08T13:00:00+05:30' },
  { id: 'th-012', title: 'Cedar Everyday Belt', slug: 'cedar-everyday-belt', description: 'A slim statement belt with a warm brushed buckle that brings shape to simple outfits.', category: 'Accessories', subcategory: 'Fashion Accessories', price: 64900, originalPrice: 79900, imageUrl: image('photo-1624222247344-550fb60583dc'), stockStatus: 'out_of_stock', createdAt: '2026-11-07T11:30:00+05:30', badge: 'Restocking soon' },
  { id: 'th-013', title: 'Chaand Drop Earrings', slug: 'chaand-drop-earrings', description: 'Light-catching drop earrings with a softly sculpted silhouette for day-to-evening wear.', category: 'Jewellery', subcategory: 'Earrings', price: 89900, originalPrice: 119900, imageUrl: image('photo-1535632066927-ab7c9ab60908'), stockStatus: 'in_stock', createdAt: '2026-11-06T17:20:00+05:30', badge: 'New' },
  { id: 'th-014', title: 'Gulnaar Pearl Necklace', slug: 'gulnaar-pearl-necklace', description: 'A luminous layered necklace that makes a simple kurti or neckline feel finished.', category: 'Jewellery', subcategory: 'Necklaces', price: 119900, imageUrl: image('photo-1515562141207-7a88fb7ce338'), stockStatus: 'in_stock', createdAt: '2026-11-05T14:10:00+05:30' },
  { id: 'th-015', title: 'Kajal Stack Bracelets', slug: 'kajal-stack-bracelets', description: 'A three-piece bracelet set with a quiet gleam and just enough everyday sparkle.', category: 'Jewellery', subcategory: 'Bracelets', price: 74900, originalPrice: 99900, imageUrl: image('photo-1611591437281-460bfbe1220a'), stockStatus: 'in_stock', createdAt: '2026-11-04T10:00:00+05:30' },
  { id: 'th-016', title: 'Jhumka Edit Set', slug: 'jhumka-edit-set', description: 'A playful set of three artificial jhumkas to rotate through festive plans and everyday dressing.', category: 'Jewellery', subcategory: 'Artificial Jewellery', price: 99900, imageUrl: image('photo-1599643478518-a784e5dc4c8f'), stockStatus: 'in_stock', createdAt: '2026-11-03T09:30:00+05:30', isNew: true },
  { id: 'th-017', title: 'Awaaz Pocket Earphones', slug: 'awaaz-pocket-earphones', description: 'Compact wireless earphones with a pocket-friendly case for music and calls on the move.', category: 'Electronics', subcategory: 'Earphones', price: 149900, originalPrice: 199900, imageUrl: image('photo-1505740420928-5e560c06d30e'), stockStatus: 'in_stock', createdAt: '2026-11-02T12:15:00+05:30', badge: 'Value pick' },
  { id: 'th-018', title: 'Pocket Glow Lamp', slug: 'pocket-glow-lamp', description: 'A small rechargeable lamp with a warm glow for bedside tables, reading nooks, and travel.', category: 'Electronics', subcategory: 'Lifestyle Gadgets', price: 129900, originalPrice: 159900, imageUrl: image('photo-1507473885765-e6ed057f782c'), stockStatus: 'in_stock', createdAt: '2026-11-01T16:00:00+05:30' },
  { id: 'th-019', title: 'Daily Charge Cable Kit', slug: 'daily-charge-cable-kit', description: 'A tidy everyday cable kit with three connectors packed into a slim travel pouch.', category: 'Electronics', subcategory: 'Everyday Electronics', price: 59900, imageUrl: image('photo-1583863788434-e58a36330cf0'), stockStatus: 'in_stock', createdAt: '2026-10-30T11:10:00+05:30' },
  { id: 'th-020', title: 'Sukoon Desk Speaker', slug: 'sukoon-desk-speaker', description: 'A compact speaker with a calm fabric finish for quiet music, podcasts, and desk days.', category: 'Electronics', subcategory: 'Lifestyle Gadgets', price: 179900, originalPrice: 219900, imageUrl: image('photo-1608043152269-423dbba4e7e1'), stockStatus: 'in_stock', createdAt: '2026-10-29T09:20:00+05:30', badge: 'New' },
  { id: 'th-021', title: 'Indigo Day Dress', slug: 'indigo-day-dress', description: 'An easy indigo dress with a clean line and enough movement for a full day out.', category: 'Clothes', subcategory: 'Casual Wear', price: 179900, originalPrice: 219900, imageUrl: image('photo-1539109136881-3be0616acf4b'), stockStatus: 'in_stock', createdAt: '2026-10-28T15:50:00+05:30' },
  { id: 'th-022', title: 'Mitti Knit Shrug', slug: 'mitti-knit-shrug', description: 'A softly textured shrug that layers beautifully over dresses, kurtis, and tees.', category: 'Clothes', subcategory: 'Winter Wear', price: 139900, originalPrice: 179900, imageUrl: image('photo-1548883354-7622d03aca27'), stockStatus: 'in_stock', createdAt: '2026-10-27T13:25:00+05:30', badge: 'Layer up' },
  { id: 'th-023', title: 'Riya Beaded Sling', slug: 'riya-beaded-sling', description: 'A petite beaded sling with a festive glint and a crossbody strap for hands-free plans.', category: 'Accessories', subcategory: 'Handbags', price: 129900, originalPrice: 169900, imageUrl: image('photo-1566150905458-1bf1fc113f0d'), stockStatus: 'in_stock', createdAt: '2026-10-25T10:30:00+05:30' },
  { id: 'th-024', title: 'Dariya Stone Ring Set', slug: 'dariya-stone-ring-set', description: 'A set of stackable rings with soft stone colour and adjustable comfort.', category: 'Jewellery', subcategory: 'Artificial Jewellery', price: 59900, imageUrl: image('photo-1605100804763-247f67b3557e'), stockStatus: 'in_stock', createdAt: '2026-10-24T08:45:00+05:30' },
];

export const categories = ['All', 'Clothes', 'Trending Wears', 'Accessories', 'Jewellery', 'Electronics'] as const;
export const featuredCategories = [
  { label: 'Kurtis & sets', category: 'Clothes', subcategory: 'Kurtis', imageUrl: image('photo-1594633312681-425c7b97ccd1', 700), tone: 'clay' },
  { label: 'Winter finds', category: 'Trending Wears', subcategory: 'Winter Ear Covers', imageUrl: image('photo-1620799140408-edc6dcb6d633', 700), tone: 'sage' },
  { label: 'Jewellery edit', category: 'Jewellery', subcategory: 'Earrings', imageUrl: image('photo-1535632066927-ab7c9ab60908', 700), tone: 'sand' },
  { label: 'Everyday tech', category: 'Electronics', subcategory: 'Lifestyle Gadgets', imageUrl: image('photo-1608043152269-423dbba4e7e1', 700), tone: 'ink' },
];

export const getProductBySlug = (slug: string) => products.find((product) => product.slug === slug);
export const discountPercent = (product: Product) => product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
