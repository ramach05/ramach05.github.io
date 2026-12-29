import { useEffect, useRef, useState } from 'react';

/** Sticky header: background after eight pixels, progress bar, active section. */
export function useHeaderScroll() {
  const progressRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Recompute the header, progress and active section on scroll.
  useEffect(() => {
    let queued = false;

    const paint = () => {
      queued = false;
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;

      // Read geometry before writing styles, otherwise the frame recalculates twice.
      const line = window.innerHeight * 0.35;
      const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav a[href^="#"]'));
      let current: string | null = null;
      for (const link of links) {
        const target = link.getAttribute('href');
        const section = target ? document.querySelector(target) : null;
        if (section && section.getBoundingClientRect().top <= line) {
          current = target;
        }
      }

      // At the very bottom the last section may never reach the line.
      if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
        current = links.at(-1)?.getAttribute('href') ?? null;
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
      setScrolled(window.scrollY > 8);
      setActive(current);
    };

    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    paint();

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return { progressRef, scrolled, active };
}
