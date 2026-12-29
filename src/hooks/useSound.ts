import { useEffect } from 'react';
import { playClick, unlockSound } from '../lib/sound';

/** One page listener: a quiet tick when a control is activated, never on hover. */
export function useSound() {
  // Delegated listeners: one unlocks audio, one plays the tick.
  useEffect(() => {
    const onPointerDown = () => unlockSound();
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest('input, textarea, select, option')) {
        return;
      }
      if (target.closest('label') && !target.closest('.form-chip')) {
        return;
      }
      if (!target.closest('a, button, [role="button"], .card[data-project], .form-chip')) {
        return;
      }
      playClick();
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      document.removeEventListener('click', onClick);
    };
  }, []);
}
