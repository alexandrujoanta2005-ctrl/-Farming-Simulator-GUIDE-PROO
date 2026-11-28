import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { categoriesQuery, guidesQuery } from "@/lib/queries";
import { CategoryCard, EmptyState, GuideCard } from "@/components/GuideCard";
import { AddGuideButton } from "@/components/admin/InlineEdit";
import { useFavorites } from "@/lib/favorites";

const NON_MACHINE = ["culturi", "animale", "harti", "moduri", "incepatori"];
const PAGE = 30;

// Grupuri ca în magazinul Farming Simulator 25 (categoriile existente rămân neschimbate)
const SHOP: { id: string; name: string; emoji: string; slugs: string[] }[] = [
  { id: "tractoare", name: "Tractoare", emoji: "🚜", slugs: ["tractoare-mici", "tractoare-medii", "tractoare-mari"] },
  { id: "camioane", name: "Camioane & transport", emoji: "🚚", slugs: ["transport"] },
  { id: "recoltare", name: "Recoltare", emoji: "🌾", slugs: ["combine", "masini-furaje", "cartofi-sfecla"] },
  { id: "sol", name: "Lucrarea solului", emoji: "⛏️", slugs: ["pluguri", "cultivatoare", "discuri", "grapa"] },
  { id: "semanat", name: "Semănat & plantat", emoji: "🌱", slugs: ["semanatori", "plantatoare"] },
  { id: "fertilizare", name: "Fertilizare & protecție", emoji: "💧", slugs: ["fertilizare", "pulverizatoare", "imprastiatoare", "intretinere-culturi"] },
  { id: "furaje", name: "Furaje & baloți", emoji: "🌿", slugs: ["cositoare", "utilaje-fan", "balotare", "infasurare"] },
  { id: "remorci", name: "Remorci", emoji: "🛻", slugs: ["remorci"] },
  { id: "manipulare", name: "Încărcare & manipulare", emoji: "🏗️", slugs: ["incarcatoare", "incarcatoare-compacte", "manipulatoare-telescopice", "stivuitoare"] },
  { id: "silvicultura", name: "Silvicultură", emoji: "🌲", slugs: ["silvicultura"] },
  { id: "animale", name: "Animale", emoji: "🐄", slugs: ["animale", "echipamente-animale"] },
  { id: "diverse", name: "Producție & diverse", emoji: "⚙️", slugs: ["utilaje", "generatoare-productie", "constructii", "diverse"] },
  { id: "dlc", name: "DLC", emoji: "📦", slugs: ["dlc"] },
];
const GROUPED = new Set(SHOP.flatMap((g) => g.slugs));

export const Route = createFileRoute("/_authenticated/fs25/")({
  head: () => ({
    meta: [
      { title: "Catalog FS25 – tractoare, combine, utilaje, DLC | FS GUIDE PRO" },
      { name: "description", content: "Catalogul Farming Simulator 25: tractoare, combine, utilaje, remorci și DLC-uri cu CP, preț și specificații." },
      { property: "og:title", content: "Catalog Farming Simulator 25" },
      { property: "og:description", content: "Tractoare, combine, utilaje, remorci și DLC-uri FS25 cu specificații." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(categoriesQuery()),
    context.queryClient.ensureQueryData(guidesQuery({ limit: 1000 })),
  ]),
  component: Fs25Page,
});

function Fs25Page() {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: all } = useSuspenseQuery(guidesQuery({ limit: 1000 }));
  const [group, setGroup] = useState("toate");
  const [f, setF] = useState("toate");
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("toate");
  const [minCp, setMinCp] = useState("");
  const [onlyDlc, setOnlyDlc] = useState(false);
  const [onlyFav, setOnlyFav] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [sort, setSort] = useState<"cp" | "pret" | "categorie" | "nume">("categorie");
  const { isFav } = useFavorites();
  const byId = useMemo(() => new Map(cats.map((c) => [c.id, c])), [cats]);
  const shopCats = useMemo(() => cats.filter((c) => !NON_MACHINE.includes(c.slug) || c.slug === "animale"), [cats]);
  const shopGroups = useMemo(() => {
    const extra = shopCats.filter((c) => !GROUPED.has(c.slug)).map((c) => c.slug);
    const gs = extra.length ? [...SHOP, { id: "altele", name: "Altele", emoji: "➕", slugs: extra }] : SHOP;
    return gs.map((g) => ({ ...g, cats: g.slugs.map((sl) => shopCats.find((c) => c.slug === sl)).filter((c): c is NonNullable<typeof c> => !!c) }))
      .filter((g) => g.cats.length);
  }, [shopCats]);
  const machineCats = useMemo(() => shopGroups.flatMap((g) => g.cats), [shopGroups]);
  const guidesCats = useMemo(() => cats.filter((c) => NON_MACHINE.includes(c.slug) && c.slug !== "animale"), [cats]);
  const countBy = useMemo(() => { const m = new Map<string, number>(); all.forEach((g) => m.set(g.category_id, (m.get(g.category_id) ?? 0) + 1)); return m; }, [all]);
  const activeGroup = shopGroups.find((g) => g.id === group);
  const order = useMemo(() => new Map(machineCats.map((c, i) => [c.slug, i])), [machineCats]);
  const machines = useMemo(() => all.filter((g) => order.has(byId.get(g.category_id)?.slug ?? "")), [all, byId, order]);
  const brands = useMemo(() => Array.from(new Set(machines.map((g) => g.brand).filter(Boolean))).sort((a, b) => a.localeCompare(b)), [machines]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const cp = Number(minCp) || 0;
    let r = machines.filter((g) => {
      const slug = byId.get(g.category_id)?.slug ?? "";
      const dlc = ((g.attributes ?? {}) as Record<string, string>)["dlc"];
      const isDlc = slug === "dlc" || (!!dlc && dlc !== "Joc de bază") || g.game.includes("–");
      if (onlyDlc && !isDlc) return false;
      if (onlyFav && !isFav(g.id)) return false;
      if (activeGroup && !activeGroup.slugs.includes(slug)) return false;
      if (f !== "toate" && slug !== f) return false;
      if (brand !== "toate" && g.brand !== brand) return false;
      if (cp && (g.horsepower ?? 0) < cp) return false;
      return !s || `${g.brand} ${g.title} ${g.summary}`.toLowerCase().includes(s);
    });
    r = [...r].sort((a, b) =>
      sort === "cp" ? (b.horsepower ?? 0) - (a.horsepower ?? 0)
      : sort === "pret" ? (a.price ?? 1e12) - (b.price ?? 1e12)
      : sort === "nume" ? a.title.localeCompare(b.title)
      : (order.get(byId.get(a.category_id)?.slug ?? "") ?? 99) - (order.get(byId.get(b.category_id)?.slug ?? "") ?? 99));
    return r;
  }, [machines, byId, order, f, q, sort, brand, minCp, onlyDlc, onlyFav, isFav, activeGroup]);
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setShown(PAGE); };

  return (
    <div className="space-y-8">
      <section className="glass relative overflow-hidden rounded-3xl p-6 md:p-10">
        <h1 className="text-4xl font-bold md:text-6xl"><span className="title-3d">Catalog</span> <span className="title-3d-neon">FS25</span></h1>
        <p className="mt-2 max-w-xl text-foreground/80">Tot magazinul Farming Simulator 25: tractoare, combine, utilaje, remorci, silvicultură și DLC-uri — cu putere și specificații.</p>
      </section>

      <section aria-label="Magazin FS25" className="glass rounded-3xl p-3 md:p-5">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 snap-x">
          <ShopTab active={group === "toate"} onClick={() => { setGroup("toate"); reset(setF)("toate"); }} emoji="🏪" label="Tot magazinul" count={machines.length} />
          {shopGroups.map((g) => (
            <ShopTab key={g.id} active={group === g.id} onClick={() => { setGroup(g.id); reset(setF)("toate"); }} emoji={g.emoji} label={g.name}
              count={g.cats.reduce((n, c) => n + (countBy.get(c.id) ?? 0), 0)} />
          ))}
        </div>
        {activeGroup ? (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {activeGroup.cats.length > 1 && (
              <SubTile active={f === "toate"} onClick={() => reset(setF)("toate")} emoji={activeGroup.emoji} label={`Toate (${activeGroup.name})`}
                count={activeGroup.cats.reduce((n, c) => n + (countBy.get(c.id) ?? 0), 0)} />
            )}
            {activeGroup.cats.map((c) => (
              <SubTile key={c.id} active={f === c.slug || activeGroup.cats.length === 1} onClick={() => reset(setF)(c.slug)} emoji={c.emoji} label={c.name} count={countBy.get(c.id) ?? 0} image={c.image_url} />
            ))}
          </div>
        ) : (
          <p className="mt-2 px-1 text-sm text-muted-foreground">Alege o secțiune a magazinului pentru a vedea subcategoriile.</p>
        )}
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">{f !== "toate" ? (machineCats.find((c) => c.slug === f)?.name ?? "Utilaje") : activeGroup ? activeGroup.name : "Toate utilajele"} <span className="text-base text-muted-foreground">({list.length})</span></h2>
          <AddGuideButton />
        </div>
        <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <input value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Caută marcă sau model…" aria-label="Caută marcă sau model"
            className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary sm:col-span-2 lg:col-span-3" />
          <select value={f} onChange={(e) => reset(setF)(e.target.value)} aria-label="Categorie" className="rounded-lg border border-input bg-card px-3 py-2 text-sm">
            <option value="toate">Toate categoriile</option>
            {(activeGroup?.cats ?? machineCats).map((c) => <option key={c.id} value={c.slug}>{c.emoji} {c.name}</option>)}
          </select>
          <select value={brand} onChange={(e) => reset(setBrand)(e.target.value)} aria-label="Marcă" className="rounded-lg border border-input bg-card px-3 py-2 text-sm">
            <option value="toate">Toate mărcile</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <input type="number" inputMode="numeric" min={0} value={minCp} onChange={(e) => reset(setMinCp)(e.target.value)} placeholder="CP minim" aria-label="CP minim"
            className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary" />
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sortare" className="rounded-lg border border-input bg-card px-3 py-2 text-sm">
            <option value="categorie">Categorie</option>
            <option value="cp">Putere (CP) ↓</option>
            <option value="pret">Preț ↑</option>
            <option value="nume">Nume A–Z</option>
          </select>
          <div className="flex gap-2">
            <button type="button" aria-pressed={onlyDlc} onClick={() => reset(setOnlyDlc)(!onlyDlc)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm ${onlyDlc ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card"}`}>DLC</button>
            <button type="button" aria-pressed={onlyFav} onClick={() => reset(setOnlyFav)(!onlyFav)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm ${onlyFav ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card"}`}>{onlyFav ? "★" : "☆"} Favorite</button>
          </div>
        </div>
        {list.length === 0 ? <EmptyState>Niciun utilaj pentru filtrele alese.</EmptyState> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, shown).map((g) => <GuideCard key={g.id} g={g} cat={byId.get(g.category_id)} />)}
          </div>
        )}
        {list.length > shown && (
          <div className="mt-5 text-center"><button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn-3d rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Arată mai multe ({list.length - shown} rămase)</button></div>
        )}
      </section>
      {guidesCats.length > 0 && (
        <section>
          <h2 className="mb-3 text-2xl font-bold">Ghiduri și alte secțiuni</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {guidesCats.map((c) => <CategoryCard key={c.id} c={c} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function ShopTab({ active, onClick, emoji, label, count }: { active: boolean; onClick: () => void; emoji: string; label: string; count: number }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`snap-start shrink-0 rounded-xl border px-3 py-2 text-left transition ${active ? "border-primary bg-primary text-primary-foreground shadow-[0_0_18px_var(--color-primary)]" : "border-border bg-card/70 hover:border-primary"}`}>
      <span className="block text-xl leading-none">{emoji}</span>
      <span className="mt-1 block whitespace-nowrap text-sm font-semibold">{label}</span>
      <span className={`block text-xs ${active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{count} utilaje</span>
    </button>
  );
}

function SubTile({ active, onClick, emoji, label, count, image }: { active: boolean; onClick: () => void; emoji: string; label: string; count: number; image?: string | null }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`tilt flex items-center gap-3 rounded-xl border p-3 text-left transition ${active ? "border-primary bg-primary/15" : "border-border bg-card/60 hover:border-primary"}`}>
      {image ? <img src={image} alt="" loading="lazy" className="h-10 w-10 rounded-lg object-cover" /> : <span className="text-2xl">{emoji}</span>}
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{label}</span>
        <span className="block text-xs text-muted-foreground">{count} utilaje</span>
      </span>
    </button>
  );
}
