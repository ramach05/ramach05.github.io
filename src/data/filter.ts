import { filterKeys } from './projects';
import type { FilterKey } from './types';

const listeners = new Set<() => void>();

export function subscribeFilter(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

/** The filter lives in ?stack=, so a selection can be shared by link. */
export function readFilter(): FilterKey {
  const requested = new URLSearchParams(window.location.search).get('stack');
  return filterKeys.find((key) => key === requested) ?? 'all';
}

export function readServerFilter(): FilterKey {
  return 'all';
}

export function setFilter(value: FilterKey) {
  const url = value === 'all' ? window.location.pathname : '?stack=' + encodeURIComponent(value);
  window.history.replaceState(null, '', url + window.location.hash);
  listeners.forEach((listener) => listener());
}
