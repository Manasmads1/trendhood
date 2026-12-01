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
  stockQuantity?: number;
  createdAt: string;
  badge?: string;
  isNew?: boolean;
};

const indianKurtiImages = ['/products/indian-kurtis/001.jpeg', '/products/indian-kurtis/002.jpeg', '/products/indian-kurtis/003.jpeg', '/products/indian-kurtis/004.jpeg', '/products/indian-kurtis/005.jpeg', '/products/indian-kurtis/006.jpeg', '/products/indian-kurtis/007.jpeg', '/products/indian-kurtis/008.jpeg', '/products/indian-kurtis/009.jpeg', '/products/indian-kurtis/010.jpeg', '/products/indian-kurtis/011.jpeg', '/products/indian-kurtis/012.jpeg', '/products/indian-kurtis/013.jpeg', '/products/indian-kurtis/014.jpeg', '/products/indian-kurtis/015.jpeg', '/products/indian-kurtis/016.jpeg', '/products/indian-kurtis/017.jpeg', '/products/indian-kurtis/018.jpeg', '/products/indian-kurtis/019.jpeg', '/products/indian-kurtis/020.jpeg', '/products/indian-kurtis/021.jpeg', '/products/indian-kurtis/022.jpeg', '/products/indian-kurtis/023.jpeg', '/products/indian-kurtis/024.jpeg', '/products/indian-kurtis/025.jpeg', '/products/indian-kurtis/026.jpeg', '/products/indian-kurtis/027.jpeg', '/products/indian-kurtis/028.jpeg', '/products/indian-kurtis/029.jpeg', '/products/indian-kurtis/030.jpeg', '/products/indian-kurtis/031.jpeg', '/products/indian-kurtis/032.jpeg', '/products/indian-kurtis/033.jpeg', '/products/indian-kurtis/034.jpeg', '/products/indian-kurtis/035.jpeg', '/products/indian-kurtis/036.jpeg', '/products/indian-kurtis/037.jpeg', '/products/indian-kurtis/038.jpeg', '/products/indian-kurtis/039.jpeg', '/products/indian-kurtis/040.jpeg', '/products/indian-kurtis/041.jpeg', '/products/indian-kurtis/042.jpeg', '/products/indian-kurtis/043.jpeg', '/products/indian-kurtis/044.jpeg'];
const fashionableKurtiImages = ['/products/fashionable-kurtis/001.jpeg', '/products/fashionable-kurtis/002.jpeg', '/products/fashionable-kurtis/003.jpeg', '/products/fashionable-kurtis/004.jpeg'];

export const products: Product[] = [
  { id: 'th-025', title: 'Indian Kurtis', slug: 'indian-kurtis', description: `Fabric: Silk Blend\nSleeve Length: Three-Quarter Sleeves\nPattern: Embroidered\nCombo of: Single\nSizes:\nXS (Bust Size: 34 in, Size Length: 45 in)\nS, M, L, XL, XXL, XXXL, 4XL, 6XL\n\nEasy Returns Available In Case Of Any Issue\nProof of Safe Delivery! Click to know on Safety Standards of Delivery`, category: 'Clothes', subcategory: 'Kurtis', price: 69900, originalPrice: 89900, imageUrl: indianKurtiImages[0], additionalImages: indianKurtiImages.slice(1), stockStatus: 'in_stock', stockQuantity: 10, createdAt: '2026-11-30T19:55:00+05:30', badge: 'New', isNew: true },
  { id: 'th-026', title: 'Fashionable Kurtis', slug: 'fashionable-kurtis', description: `Fabric: Cotton Blend\nSleeve Length: Three-Quarter Sleeves\nPattern: Solid\nCombo of: Single\nSizes:\nS (Bust Size: 36 in, Size Length: 29 in)\nXL (Bust Size: 42 in, Size Length: 32 in)\nXS (Bust Size: 34 in, Size Length: 29 in)\nL (Bust Size: 40 in, Size Length: 29 in)\nXXL (Bust Size: 44 in, Size Length: 32 in)\nXXXL (Bust Size: 46 in, Size Length: 29 in)\nM (Bust Size: 38 in, Size Length: 32 in)\n\nEasy Returns Available In Case Of Any Issue`, category: 'Clothes', subcategory: 'Kurtis', price: 59900, originalPrice: 79900, imageUrl: fashionableKurtiImages[0], additionalImages: fashionableKurtiImages.slice(1), stockStatus: 'in_stock', stockQuantity: 10, createdAt: '2026-11-30T19:56:00+05:30', badge: 'New', isNew: true },
  { id: 'th-027', title: 'Men’s Pink and Lavender Plain Hoodie Combo Pack of 2', slug: 'mens-pink-lavender-plain-hoodie-combo-pack-2', description: `Fabric: Cotton Blend\nColor: Pink\nPattern: Solid\nType: Pullover\nNeck/ Collar: Hood\nSleeve Length: Long Sleeves\nNet Quantity (N): 2\nSizes: S (Chest Size: 38 in, Length Size: 26 in); M (Chest Size: 40 in, Length Size: 27 in); L (Chest Size: 42 in, Length Size: 28 in); XL (Chest Size: 44 in, Length Size: 29 in)\n\nUpgrade your winter wardrobe with this stylish combo of two men's plain hoodies in classic PINK and LAVENDER colours. Designed with a comfortable hood, full sleeves, ribbed cuffs and hem, and a spacious front kangaroo pocket. These versatile solid-colour sweatshirts are suitable for everyday casual wear, outings and winter styling. A practical two-piece combo for a clean and effortless look.\nCountry of Origin: India`, category: 'Trending Wears', subcategory: 'Winter Wear', price: 62900, imageUrl: '/products/hoodie-combo/Screenshot 2026-12-01 213125.png', additionalImages: ['/products/hoodie-combo/Screenshot 2026-12-01 213144.png', '/products/hoodie-combo/Screenshot 2026-12-01 213207.png'], stockStatus: 'in_stock', stockQuantity: 10, createdAt: '2026-11-30T19:57:00+05:30', badge: 'Linked listing' },
  { id: 'th-028', title: 'Black sport shoes for Running, Walking, Gym, Treaking', slug: 'black-sport-shoes-running-walking-gym-treaking', description: `Material: Mesh\nSole Material: EVA\nColor: Black\nType: Running Shoes\nPattern: Solid\nNet Quantity (N): 1\nAnkle Height: Regular\nGeneric Name: Sports Shoes\nSizes:\nIND-6 (Foot Length Size: 24 cm, Foot Width Size: 7 cm)\nIND-7 (Foot Length Size: 24.5 cm, Foot Width Size: 7.2 cm)\nIND-8 (Foot Length Size: 25.5 cm, Foot Width Size: 7.6 cm)\nIND-9 (Foot Length Size: 25 cm, Foot Width Size: 7.4 cm)\nIND-10 (Foot Length Size: 25.4 cm, Foot Width Size: 7.6 cm)\n\nCountry of Origin: India`, category: 'Accessories', subcategory: 'Men Sports Shoes', price: 29900, imageUrl: '/products/black-sport-shoes/Screenshot 2026-12-01 213446.png', additionalImages: ['/products/black-sport-shoes/Screenshot 2026-12-01 213500.png', '/products/black-sport-shoes/Screenshot 2026-12-01 213509.png'], stockStatus: 'in_stock', stockQuantity: 10, createdAt: '2026-11-30T19:58:00+05:30', badge: 'Linked listing' },
];

export const categories = ['All', 'Clothes', 'Trending Wears', 'Accessories', 'Jewellery', 'Electronics'] as const;
export const featuredCategories = [
  { label: 'Kurtis & sets', category: 'Clothes', subcategory: 'Kurtis', imageUrl: indianKurtiImages[0], tone: 'clay' },
  { label: 'Winter finds', category: 'Trending Wears', subcategory: 'Winter Wear', imageUrl: '/category-placeholders/winter-finds.svg', tone: 'sage' },
  { label: 'Jewellery edit', category: 'Jewellery', subcategory: 'Jewellery', imageUrl: '/category-placeholders/jewellery-edit.svg', tone: 'sand' },
  { label: 'Everyday tech', category: 'Electronics', subcategory: 'Lifestyle Gadgets', imageUrl: '/category-placeholders/everyday-tech.svg', tone: 'ink' },
];

export const getProductBySlug = (slug: string) => products.find((product) => product.slug === slug);
export const discountPercent = (product: Product) => product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
