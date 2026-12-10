import { useCallback, useEffect, useState } from 'react';
import { data } from './data';

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

// Простий спільний стан між компонентами: підписники на ключ.
const listeners = new Map<string, Set<() => void>>();

export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  useEffect(() => {
    const fn = () => setValue(read(key, fallback));
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key)!.add(fn);
    return () => void listeners.get(key)!.delete(fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(read(key, fallback)) : v;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* приватний режим — живемо без збереження */
      }
      setValue(next);
      listeners.get(key)?.forEach((fn) => fn());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );
  return [value, set];
}

export function useFavorites() {
  const [favs, setFavs] = useStored<string[]>('favorites', []);
  const toggle = (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  return { favs, isFav: (id: string) => favs.includes(id), toggle };
}

/** owned з JSON, перекритий локальними перемикачами. */
export function useOwned() {
  const [overrides, setOverrides] = useStored<Record<string, boolean>>('ownedOverrides', {});
  const isOwned = (id: string) => overrides[id] ?? data.palettes.find((p) => p.id === id)?.owned ?? false;
  const setOwned = (id: string, value: boolean) =>
    setOverrides((o) => {
      const json = data.palettes.find((p) => p.id === id)?.owned;
      const next = { ...o };
      if (value === json) delete next[id];
      else next[id] = value;
      return next;
    });
  return { isOwned, setOwned, overrides };
}
