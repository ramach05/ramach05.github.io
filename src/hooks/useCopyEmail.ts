import { useCallback, useEffect, useRef, useState } from 'react';

/** Address copying: a status region announces the result, the label resets. */
export function useCopyEmail(email: string, copiedLabel: string) {
  const [status, setStatus] = useState('');
  const timer = useRef<number | undefined>(undefined);

  // Clear the timer on unmount so state never changes after leaving.
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(() => {
    const flash = () => {
      setStatus(copiedLabel);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setStatus(''), 2600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(flash, () => {
        // The browser blocks the clipboard, so the mailto link next to it still works.
        setStatus(email);
      });
      return;
    }
    setStatus(email);
  }, [copiedLabel, email]);

  return { status, copy };
}
