import { useEffect, type RefObject } from 'react';

/** Spotlight under the pointer: coordinates land in --mx and --my. */
export function useSpotlight(ref: RefObject<HTMLElement | null>) {
  // One listener per page, frames coalesced through requestAnimationFrame.
  useEffect(() => {
    const host = ref.current;
    if (
      !host ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    let frame = 0;
    let node: HTMLElement | null = null;
    let event: PointerEvent | null = null;

    const onMove = (pointerEvent: PointerEvent) => {
      const target = pointerEvent.target;
      const spot = target instanceof Element ? target.closest<HTMLElement>('.spot') : null;
      if (!spot) {
        node = null;
        return;
      }
      node = spot;
      event = pointerEvent;
      if (frame) {
        return;
      }
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!node || !event) {
          return;
        }
        const box = node.getBoundingClientRect();
        node.style.setProperty('--mx', event.clientX - box.left + 'px');
        node.style.setProperty('--my', event.clientY - box.top + 'px');
      });
    };

    host.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      host.removeEventListener('pointermove', onMove);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [ref]);
}
