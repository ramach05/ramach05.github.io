import { useCallback, useSyncExternalStore } from 'react';
import { getServerTheme, readTheme, setTheme, subscribeTheme } from '../theme';

/** The theme lives on the html attribute, so the store reads the DOM late. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, getServerTheme);

  const toggle = useCallback(() => {
    setTheme(readTheme() === 'dark' ? 'light' : 'dark');
  }, []);

  return { theme, toggle };
}
