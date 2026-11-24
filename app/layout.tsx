import type { Metadata } from 'next';
import './globals.css';
import { storeConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: `${storeConfig.brand} — ${storeConfig.tagline}`,
  description: 'An accessible, stylish Indian online shopping and reselling boutique founded by Soni Bala.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
