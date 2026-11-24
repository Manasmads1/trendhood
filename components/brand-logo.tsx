import Image from 'next/image';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand-lockup${compact ? ' brand-lockup--compact' : ''}`}>
      <Image src="/trendhood-logo.png" alt="TrendHood" width={42} height={42} className="brand-lockup__image" />
      <span className="brand-lockup__wordmark">TrendHood</span>
    </span>
  );
}
