import type { Metadata } from 'next';
import './globals.css';
import { storeConfig } from '@/lib/config';
import { MotionShell } from '@/components/motion-shell';

export const metadata: Metadata = {
  title: `${storeConfig.brand} — ${storeConfig.tagline}`,
  description: 'An accessible, stylish Indian online shopping and reselling boutique founded by Soni Bala.',
  icons: { icon: '/trendhood-logo.png' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body><MotionShell>{children}</MotionShell></body>
    </html>
  );
}
