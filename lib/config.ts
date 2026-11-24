export const storeConfig = {
  brand: 'TrendHood',
  founder: 'Soni Bala',
  tagline: 'Small finds. Strong personal style.',
  support: {
    whatsapp: '8510946344',
    whatsappHref: 'https://wa.me/918510946344',
    call: '9821266392',
    callHref: 'tel:+919821266392',
  },
  delivery: {
    standard: 0,
    express: 50,
    expressNote: 'Target under 5 days, subject to serviceability and courier availability.',
  },
  payment: {
    upiId: process.env.UPI_ID ?? '',
    payeeName: process.env.UPI_PAYEE_NAME ?? 'TrendHood',
    qrImageUrl: process.env.NEXT_PUBLIC_UPI_QR_IMAGE_URL ?? '',
  },
  policies: {
    shipping: 'Orders are packed with care and handed to a suitable delivery partner. Delivery timing depends on your address and courier serviceability.',
    returns: 'If your item arrives damaged or materially different from the order, contact us within 48 hours with photos so we can review the request.',
    verification: 'Every order is reviewed by TrendHood before dispatch. UPI payments remain pending until payment proof is checked manually.',
  },
} as const;

export const formatINR = (paise: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
