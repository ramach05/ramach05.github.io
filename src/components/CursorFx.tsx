import { useEffect, useRef } from 'react';

/** Pointer follower; a device without a fine pointer keeps the native cursor. */
export function CursorFx() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  // Add the custom cursor only where a real pointer can follow it.
  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!root || !dot || !ring) {
      return;
    }
    const html = document.documentElement;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let layered = false;
    let layer: MutationObserver | null = null;

    const place = (node: HTMLElement, px: number, py: number) => {
      node.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    };

    // A modal dialog lives in the top layer, so the cursor joins it as a popover.
    const showLayer = () => {
      if (typeof root.showPopover !== 'function') {
        return false;
      }
      try {
        if (!root.matches(':popover-open')) {
          root.showPopover();
        }
        layered = true;
        html.classList.add('has-cursor-layer');
        return true;
      } catch {
        root.removeAttribute('popover');
        return false;
      }
    };

    // Show it again after the dialog, which puts the cursor above the modal.
    const raise = () => {
      if (!layered) {
        return;
      }
      try {
        if (root.matches(':popover-open')) {
          root.hidePopover();
        }
        root.showPopover();
      } catch {
        layered = false;
        html.classList.remove('has-cursor-layer');
      }
    };

    const onMove = (event: PointerEvent) => {
      const x = event.clientX;
      const y = event.clientY;
      place(dot, x, y);
      place(ring, x, y);
      root.classList.remove('is-hidden');
      if (!visible) {
        visible = true;
        html.classList.add('has-cursor');
      }
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        root.dataset.state = 'text';
      } else if (target.closest('.card[data-project]')) {
        root.dataset.state = 'card';
      } else if (target.closest('a, button, [role="button"], .form-chip')) {
        root.dataset.state = 'link';
      } else {
        delete root.dataset.state;
      }
    };

    const onDown = () => root.classList.add('is-down');
    const onUp = () => root.classList.remove('is-down');

    // mouseout with no related target means the pointer left the window.
    const onOut = (event: MouseEvent) => {
      if (event.relatedTarget) {
        return;
      }
      visible = false;
      root.classList.add('is-hidden');
    };

    const enable = () => {
      document.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerover', onOver, { passive: true });
      document.addEventListener('pointerdown', onDown, { passive: true });
      document.addEventListener('pointerup', onUp, { passive: true });
      document.addEventListener('mouseout', onOut);

      layer?.disconnect();
      layer = null;
      if (showLayer()) {
        layer = new MutationObserver(() => {
          if (html.classList.contains('is-locked')) {
            raise();
          }
        });
        layer.observe(html, { attributes: true, attributeFilter: ['class'] });
      }
    };

    const disable = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseout', onOut);
      layer?.disconnect();
      layer = null;
      if (layered && typeof root.hidePopover === 'function') {
        try {
          if (root.matches(':popover-open')) {
            root.hidePopover();
          }
        } catch {
          // The fallback native cursor covers the dialog.
        }
      }
      layered = false;
      html.classList.remove('has-cursor-layer');
      html.classList.remove('has-cursor');
      root.classList.remove('is-hidden', 'is-down');
      delete root.dataset.state;
      visible = false;
    };

    const sync = () => {
      if (fine.matches && !reduced.matches) {
        enable();
      } else {
        disable();
      }
    };

    sync();
    fine.addEventListener('change', sync);
    reduced.addEventListener('change', sync);

    return () => {
      disable();
      fine.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true" ref={rootRef} popover="manual">
      <div className="cursor-dot" ref={dotRef} />
      <div className="cursor-ring" ref={ringRef}>
        <span className="cursor-ring-core" />
      </div>
    </div>
  );
}
