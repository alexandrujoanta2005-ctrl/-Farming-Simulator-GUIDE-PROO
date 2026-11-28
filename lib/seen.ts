import { useCallback, useEffect, useState } from "react";

// Tracks which items the visitor has seen on this device (badge counts).
export function countUnseen(ids: string[], seen: string[]) {
  const s = new Set(seen);
  return ids.filter((id) => !s.has(id)).length;
}

export function useSeen(key: "messages" | "notifications") {
  const storageKey = `fsg-seen-${key}`;
  const [seen, setSeen] = useState<string[]>([]);
  useEffect(() => {
    try {
      setSeen(JSON.parse(localStorage.getItem(storageKey) ?? "[]"));
    } catch {
      setSeen([]);
    }
    const onEvt = (e: Event) => {
      if ((e as CustomEvent).detail === storageKey) setSeen(JSON.parse(localStorage.getItem(storageKey) ?? "[]"));
    };
    window.addEventListener("fsg-seen", onEvt);
    return () => window.removeEventListener("fsg-seen", onEvt);
  }, [storageKey]);
  const markSeen = useCallback(
    (ids: string[]) => {
      const merged = Array.from(new Set([...JSON.parse(localStorage.getItem(storageKey) ?? "[]"), ...ids]));
      localStorage.setItem(storageKey, JSON.stringify(merged));
      setSeen(merged);
      window.dispatchEvent(new CustomEvent("fsg-seen", { detail: storageKey }));
    },
    [storageKey],
  );
  return { seen, markSeen };
}
