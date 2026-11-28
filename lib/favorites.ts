import { useCallback, useEffect, useState } from "react";

const KEY = "fsgp-favorites";
const read = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
};

/** Favourites are stored on this device only (like read/unread badges). */
export function useFavorites() {
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => {
    setFavs(read());
    const on = () => setFavs(read());
    window.addEventListener("fsgp-favorites", on);
    return () => window.removeEventListener("fsgp-favorites", on);
  }, []);
  const toggle = useCallback((id: string) => {
    const cur = read();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("fsgp-favorites"));
  }, []);
  return { favs, isFav: (id: string) => favs.includes(id), toggle };
}
