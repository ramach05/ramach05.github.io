import { useEffect, useState } from 'react';

export interface GithubStats {
  repos: number;
  stars: number;
}

function isGithubStats(value: unknown): value is GithubStats {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.repos === 'number' && typeof record.stars === 'number';
}

/** Numbers ship next to the site and the build refreshes them, no third party. */
export function useGithubStats() {
  const [data, setData] = useState<GithubStats | null>(null);
  const [failed, setFailed] = useState(false);

  // Read the numbers after the first paint so LCP stays untouched.
  useEffect(() => {
    let cancelled = false;

    const load = () => {
      fetch('/github.json')
        .then((response) =>
          response.ok ? response.json() : Promise.reject(new Error('github.json')),
        )
        .then((payload: unknown) => {
          if (!isGithubStats(payload)) {
            throw new Error('github.json: unexpected payload');
          }
          if (!cancelled) {
            setData(payload);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setFailed(true);
          }
        });
    };

    // The request leaves after the first paint and leaves LCP alone.
    let idle: number | undefined;
    let timer: number | undefined;
    if (typeof window.requestIdleCallback === 'function') {
      idle = window.requestIdleCallback(load, { timeout: 2500 });
    } else {
      timer = globalThis.setTimeout(load, 1200);
    }

    return () => {
      cancelled = true;
      if (idle !== undefined) {
        window.cancelIdleCallback(idle);
      }
      if (timer !== undefined) {
        globalThis.clearTimeout(timer);
      }
    };
  }, []);

  return { data, failed };
}
