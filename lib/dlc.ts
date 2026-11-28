import type { Guide } from "@/lib/types";

export type DlcItem = { name: string; type: string };

const attrs = (g: Guide) => (g.attributes ?? {}) as Record<string, string>;

/** Lines "Nume — tip" from the DLC's utilaje_incluse attribute. */
export function dlcItems(g: Guide): DlcItem[] {
  return (attrs(g)["utilaje_incluse"] ?? "")
    .split("\n").map((l) => l.trim()).filter(Boolean)
    .map((l) => { const [name, ...rest] = l.split(" — "); return { name: name!.trim(), type: rest.join(" — ").trim() }; });
}

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");

/** A catalog machine matches a DLC item when their names are the same (ignoring spacing/punctuation). */
export function sameMachine(itemName: string, title: string) {
  const a = norm(itemName), b = norm(title);
  if (!a || !b) return false;
  return a === b || (b.length >= 8 && a.startsWith(b)) || (a.length >= 8 && b.startsWith(a));
}

/** DLC guides that list this machine, plus a manual attributes.dlc value. */
export function dlcsForMachine(g: Guide, dlcs: Guide[]): Guide[] {
  return dlcs.filter((d) => d.id !== g.id && dlcItems(d).some((i) => sameMachine(i.name, g.title)));
}

export const dlcDate = (g: Guide) => attrs(g)["data_iso"] || g.created_at.slice(0, 10);
export const isFreeDlc = (g: Guide) => /gratuit/i.test(attrs(g)["tip"] ?? "") || /gratuit/i.test(attrs(g)["pret_dlc"] ?? "");
export const sortDlcs = (list: Guide[]) => [...list].sort((a, b) => dlcDate(a).localeCompare(dlcDate(b)));
