'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function MotionShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = 'ready';

    const timer = window.setTimeout(() => {
      setLoading(false);
      root.dataset.siteReady = 'true';
    }, 1650);

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );

    const refreshReveals = () => {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => revealObserver.observe(element));
    };
    refreshReveals();

    let frame = 0;
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let magneticTarget: HTMLElement | null = null;
    const moveCursor = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      const nextMagnetic = (event.target as HTMLElement).closest<HTMLElement>('[data-magnetic]');
      if (magneticTarget && magneticTarget !== nextMagnetic) {
        magneticTarget.style.setProperty('--mag-x', '0');
        magneticTarget.style.setProperty('--mag-y', '0');
      }
      magneticTarget = nextMagnetic;
      if (magneticTarget) {
        const rect = magneticTarget.getBoundingClientRect();
        magneticTarget.style.setProperty('--mag-x', `${((event.clientX - rect.left) / rect.width - 0.5) * 2}`);
        magneticTarget.style.setProperty('--mag-y', `${((event.clientY - rect.top) / rect.height - 0.5) * 2}`);
      }
      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          root.style.setProperty('--cursor-x', `${pointerX}px`);
          root.style.setProperty('--cursor-y', `${pointerY}px`);
          root.style.setProperty('--scroll-y', `${window.scrollY}px`);
          frame = 0;
        });
      }
    };
    const clickPulse = (event: PointerEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('a, button, [data-motion-target]');
      if (!target) return;
      target.classList.remove('is-tapping');
      window.requestAnimationFrame(() => target.classList.add('is-tapping'));
      window.setTimeout(() => target.classList.remove('is-tapping'), 820);
      const burst = document.createElement('span');
      burst.className = 'click-burst';
      burst.style.left = `${event.clientX}px`;
      burst.style.top = `${event.clientY}px`;
      burst.style.setProperty('--burst-tone', event.clientX % 2 ? 'var(--studio-orange)' : '#f4a3a3');
      document.body.appendChild(burst);
      window.setTimeout(() => burst.remove(), 900);
    };
    const handleScroll = () => {
      root.style.setProperty('--scroll-y', `${window.scrollY}px`);
      root.style.setProperty('--scroll-progress', `${Math.min(window.scrollY / Math.max(document.body.scrollHeight - window.innerHeight, 1), 1)}`);
    };
    handleScroll();

    document.addEventListener('pointermove', moveCursor, { passive: true });
    document.addEventListener('pointerdown', clickPulse, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    const mutationObserver = new MutationObserver(refreshReveals);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      if (frame) window.cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', moveCursor);
      document.removeEventListener('pointerdown', clickPulse);
      window.removeEventListener('scroll', handleScroll);
      mutationObserver.disconnect();
      revealObserver.disconnect();
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {loading && (
          <motion.div
            className="site-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            transition={{ duration: 0.55, ease: [0.22, 0.8, 0.24, 1] }}
            aria-label="Loading TrendHood"
            role="status"
          >
            <div className="site-loader__zoom site-loader__zoom--one" />
            <div className="site-loader__zoom site-loader__zoom--two" />
            <div className="site-loader__zoom site-loader__zoom--three" />
            <div className="site-loader__zoom site-loader__zoom--four" />
            <div className="site-loader__center">
              <span className="site-loader__wordmark">TREND<span>HOOD</span></span>
              <span className="site-loader__label">Good things are loading</span>
              <span className="site-loader__dots" aria-hidden="true"><i /><i /><i /></span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="motion-cursor" aria-hidden="true" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          className="route-transition"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.52, ease: [0.22, 0.8, 0.24, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
