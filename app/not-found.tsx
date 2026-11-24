import Link from 'next/link';

export default function NotFound() {
  return <main className="grid min-h-screen place-items-center bg-[#fffaf6] p-6 text-center"><div><span className="display text-7xl text-[#ff5400]">404</span><h1 className="display mt-4 text-4xl">That page wandered off.</h1><p className="mt-3 text-sm text-[#71665f]">Let’s get you back to the good stuff.</p><Link href="/" className="mt-7 inline-flex rounded-full bg-[#171411] px-6 py-3 text-xs font-extrabold uppercase tracking-[.12em] text-white">Back to TrendHood</Link></div></main>;
}
