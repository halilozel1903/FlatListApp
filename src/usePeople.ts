import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchPeople, type Person } from './people';

type Status = 'loading' | 'refreshing' | 'idle' | 'failed';

const newSeed = () => Math.random().toString(36).slice(2, 10);

/** The people that are loaded so far, one page after the other. */
export function usePeople() {
  const [people, setPeople] = useState<Person[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const list = useRef({ seed: newSeed(), nextPage: 1, request: 0, isLoading: false }).current;

  const load = useCallback(
    async (kind: 'loading' | 'refreshing') => {
      const request = ++list.request;
      const isRefresh = kind === 'refreshing';
      const seed = isRefresh ? newSeed() : list.seed;
      const page = isRefresh ? 1 : list.nextPage;
      list.isLoading = true;
      setStatus(kind);
      try {
        const loaded = await fetchPeople(seed, page);
        if (request !== list.request) return; // A refresh has started since.
        list.seed = seed;
        list.nextPage = page + 1;
        setPeople((current) => (isRefresh ? loaded : [...current, ...loaded]));
        setStatus('idle');
      } catch {
        if (request === list.request) setStatus('failed');
      } finally {
        if (request === list.request) list.isLoading = false;
      }
    },
    [list],
  );

  // FlatList can report the end of the list more than once, so a page that is on its way is enough.
  const loadMore = useCallback(() => {
    if (!list.isLoading) load('loading');
  }, [list, load]);
  const refresh = useCallback(() => load('refreshing'), [load]);

  useEffect(() => {
    load('loading');
  }, [load]);

  return { people, status, loadMore, refresh };
}
