import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { categoriesQuery, guidesQuery } from "@/lib/queries";
import { EmptyState, GuideCard } from "@/components/GuideCard";
import { AddGuideButton } from "@/components/admin/InlineEdit";
import { useFavorites } from "@/lib/favorites";
import { dlcItems, isFreeDlc, sortDlcs } from "@/lib/dlc";
import type { Guide } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react";

export const Route = createFileRoute("/_authenticated/fs25/$categorie")({
  loader: async ({ context, params }) => {
    const cats = await context.queryClient.ensureQueryData(categoriesQuery());
    const cat = cats.find((c) => c.slug === params.categorie);
    if (!cat) throw notFound();
    await context.queryClient.ensureQueryData(guidesQuery({ categoryId: cat.id }));
    return { name: cat.name, description: cat.description };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.name} – FS25 | FS GUIDE PRO` : "Categorie – FS GUIDE PRO" },
      { name: "description", content: loaderData?.description || "Ghiduri FS25" },
      { property: "og:title", content: loaderData ? `${loaderData.name} – FS25` : "Categorie FS25" },
      { property: "og:description", content: loaderData?.description || "Ghiduri FS25" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CategoryRoute,
});

function CategoryRoute() {
  const { categorie } = Route.useParams();
  return categorie === "dlc" ? <DlcPage /> : <CategoryPage />;
}

function CategoryPage() {
  const { categorie } = Route.useParams();
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const cat = cats.find((c) => c.slug === categorie);
  if (!cat) throw notFound();
  const { data: guides } = useSuspenseQuery(guidesQuery({ categoryId: cat.id }));
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState("toate");
  const [sort, setSort] = useState<"recent" | "cp">("recent");

  const [kind, setKind] = useState("toate");
  const [onlyFav, setOnlyFav] = useState(false);
  const { isFav } = useFavorites();
  const kindOf = (g: (typeof guides)[number]) => { const a = (g.attributes ?? {}) as Record<string, unknown>; return String(a["tip_animal"] ?? a["Subcategorie"] ?? ""); };
  const [brand, setBrand] = useState("toate");
  const brands = useMemo(() => Array.from(new Set(guides.map((g) => g.brand).filter(Boolean))).sort(), [guides]);
  const kinds = useMemo(() => Array.from(new Set(guides.map(kindOf).filter(Boolean))), [guides]);

  const list = useMemo(() => {
    const s = q.toLowerCase();
    let r = guides.filter((g) => (diff === "toate" || g.difficulty === diff) &&
      (kind === "toate" || kindOf(g) === kind) && (brand === "toate" || g.brand === brand) && (!onlyFav || isFav(g.id)) &&
      (!s || [g.title, g.summary, g.brand].some((x) => x.toLowerCase().includes(s))));
    if (sort === "cp") r = [...r].sort((a, b) => (b.horsepower ?? 0) - (a.horsepower ?? 0));
    return r;
  }, [guides, q, diff, sort, kind, onlyFav, isFav, brand]);

  return (
    <div>
      <Link to="/fs25" className="text-sm text-muted-foreground hover:text-primary">← FS25</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">{cat.emoji} {cat.name}</h1><AddGuideButton categoryId={cat.id} /></div>
      <p className="mb-5 text-muted-foreground">{cat.description}</p>
      {categorie === "incepatori" && <Button asChild className="mb-5"><Link to="/calendar-recolte"><CalendarDays /> Recoltele — calendar</Link></Button>}
      {kinds.length > 1 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {["toate", ...kinds].map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm capitalize ${kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>
              {k === "toate" ? "Toate" : k}
            </button>
          ))}
        </div>
      )}
      <div className="mb-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => setOnlyFav((v) => !v)} aria-pressed={onlyFav}
          className={`rounded-lg border px-3 py-2 text-sm ${onlyFav ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card"}`}>
          {onlyFav ? "★ Favorite" : "☆ Favorite"}
        </button>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Caută în ${cat.name}…`}
          className="min-w-48 flex-1 rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary" />
        {brands.length > 1 && (
          <select value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Marcă" className="rounded-lg border border-input bg-card px-3 py-2 text-sm">
            <option value="toate">Toate mărcile</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        )}
        <select value={diff} onChange={(e) => setDiff(e.target.value)} className="rounded-lg border border-input bg-card px-3 py-2 text-sm">
          <option value="toate">Toate nivelurile</option>
          <option value="începător">Începător</option>
          <option value="mediu">Mediu</option>
          <option value="avansat">Avansat</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as "recent" | "cp")} className="rounded-lg border border-input bg-card px-3 py-2 text-sm">
          <option value="recent">Cele mai recente</option>
          <option value="cp">Putere (CP)</option>
        </select>
      </div>
      {list.length === 0 ? (
        <EmptyState>{guides.length === 0 ? "Încă nu există elemente în această categorie." : "Niciun rezultat pentru filtrele alese."}</EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((g) => <GuideCard key={g.id} g={g} cat={cat} />)}
        </div>
      )}
    </div>
  );
}

function DlcPage() {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const cat = cats.find((c) => c.slug === "dlc")!;
  const { data: guides } = useSuspenseQuery(guidesQuery({ categoryId: cat.id }));
  const [tab, setTab] = useState<"toate" | "platite" | "gratuite">("toate");
  const sorted = useMemo(() => sortDlcs(guides), [guides]);
  const paid = sorted.filter((g) => !isFreeDlc(g));
  const free = sorted.filter(isFreeDlc);
  return (
    <div className="space-y-6">
      <Link to="/fs25" className="text-sm text-muted-foreground hover:text-primary">← FS25</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{cat.emoji} {cat.name}</h1><AddGuideButton categoryId={cat.id} />
      </div>
      <p className="text-muted-foreground">Toate DLC-urile oficiale Farming Simulator 25, în ordinea lansării. Apasă pe un DLC pentru copertă, galerie, trailer și utilajele incluse.</p>
      <div className="flex gap-2">
        {([["toate", `Toate (${sorted.length})`], ["platite", `Plătite (${paid.length})`], ["gratuite", `Gratuite (${free.length})`]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}
            className={`rounded-full border px-4 py-1.5 text-sm ${tab === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{l}</button>
        ))}
      </div>
      {sorted.length === 0 && <EmptyState>Încă nu există DLC-uri.</EmptyState>}
      {tab !== "gratuite" && paid.length > 0 && <DlcSection title="💳 DLC-uri plătite, expansiuni și Season Pass" list={paid} />}
      {tab !== "platite" && free.length > 0 && <DlcSection title="🎁 Pachete oficiale gratuite" list={free} />}
    </div>
  );
}

function DlcSection({ title, list }: { title: string; list: Guide[] }) {
  return (
    <section>
      <h2 className="mb-3 text-2xl font-bold">{title}</h2>
      <ol className="relative space-y-4 border-l-2 border-primary/40 pl-5">
        {list.map((g) => {
          const a = (g.attributes ?? {}) as Record<string, string>;
          const n = dlcItems(g).length;
          return (
            <li key={g.id} className="relative">
              <span className="absolute -left-[27px] top-5 h-3 w-3 rounded-full bg-primary shadow-[0_0_10px_var(--color-primary)]" />
              <Link to="/ghid/$id" params={{ id: g.id }} className="farm-card tilt grid overflow-hidden sm:grid-cols-[260px_1fr]">
                {g.image_url ? <img src={g.image_url} alt={`Copertă ${g.title}`} loading="lazy" className="aspect-video h-full w-full object-cover" />
                  : <div className="flex aspect-video items-center justify-center bg-secondary/40 text-4xl">📦</div>}
                <div className="p-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {a["data_lansare"] && <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">📅 {a["data_lansare"]}</span>}
                    {a["tip"] && <span className="rounded-full border border-primary/50 px-2 py-0.5 text-primary">{a["tip"]}</span>}
                    {a["pret_dlc"] && <span className="text-muted-foreground">{a["pret_dlc"]}</span>}
                    {!g.published && <span className="text-destructive">Draft</span>}
                  </div>
                  <h3 className="mt-2 text-xl font-bold leading-tight">{g.title}</h3>
                  {g.summary && <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{g.summary}</p>}
                  {n > 0 && <p className="mt-2 text-xs text-muted-foreground">🚜 {n} utilaje incluse</p>}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
