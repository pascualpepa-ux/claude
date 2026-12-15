"use client";
import { useCallback, useEffect, useState } from "react";
import type { Horizon, InvestorProfile } from "./types";

const PROFILE_KEY = "invertometro.profile";
const WATCH_KEY = "invertometro.watchlist";
const HORIZON_KEY = "invertometro.horizon";

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("invertometro:store"));
  } catch {
    /* almacenamiento no disponible */
  }
}

function useStored<T>(key: string, fallback: T): [T, (v: T) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setValue(read(key, fallback));
    sync();
    setReady(true);
    window.addEventListener("invertometro:store", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("invertometro:store", sync);
      window.removeEventListener("storage", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback((v: T) => write(key, v), [key]);
  return [value, set, ready];
}

export const useProfile = () => useStored<InvestorProfile | null>(PROFILE_KEY, null);
export const useHorizon = () => useStored<Horizon | null>(HORIZON_KEY, null);

export function useWatchlist() {
  const [list, setList, ready] = useStored<string[]>(WATCH_KEY, []);
  const toggle = useCallback(
    (t: string) => setList(list.includes(t) ? list.filter((x) => x !== t) : [...list, t]),
    [list, setList],
  );
  return { list, toggle, ready };
}
