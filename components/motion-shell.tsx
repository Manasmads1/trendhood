'use client';

import Image from 'next/image';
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
    }, 1250);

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
    const moveCursor = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          root.style.setProperty('--cursor-x', `${pointerX}px`);
          root.style.setProperty('--cursor-y', `${pointerY}px`);
          frame = 0;
        });
      }
    };
    const clickPulse = (event: PointerEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('a, button, [data-motion-target]');
      if (!target) return;
      target.classList.remove('is-tapping');
      window.requestAnimationFrame(() => target.classList.add('is-tapping'));
      window.setTimeout(() => target.classList.remove('is-tapping'), 620);
    };

    document.addEventListener('pointermove', moveCursor, { passive: true });
    document.addEventListener('pointerdown', clickPulse, { passive: true });
    const mutationObserver = new MutationObserver(refreshReveals);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      if (frame) window.cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', moveCursor);
      document.removeEventListener('pointerdown', clickPulse);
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
            <div className="site-loader__ribbon site-loader__ribbon--left" />
            <div className="site-loader__ribbon site-loader__ribbon--right" />
            <div className="site-loader__center">
              <Image src="/trendhood-logo.png" alt="" width={160} height={160} className="site-loader__logo" priority />
              <span className="site-loader__label">A little something good</span>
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
