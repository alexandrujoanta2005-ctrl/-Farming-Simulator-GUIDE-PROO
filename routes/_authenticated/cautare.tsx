import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { categoriesQuery, guidesQuery } from "@/lib/queries";
import { EmptyState, GuideCard } from "@/components/GuideCard";

export const Route = createFileRoute("/_authenticated/cautare")({
  validateSearch: (s: Record<string, unknown>) => ({ q: typeof s["q"] === "string" ? s["q"].slice(0, 100) : "" }),
  head: () => ({
    meta: [
      { title: "Căutare ghiduri – FS GUIDE PRO" },
      { name: "description", content: "Caută în toate ghidurile Farming Simulator 25." },
      { property: "og:title", content: "Căutare ghiduri FS25" },
      { property: "og:description", content: "Caută în toate ghidurile Farming Simulator 25." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(categoriesQuery()),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/cautare" });
  const [text, setText] = useState(q);
  const [cat, setCat] = useState("");
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const res = useQuery(guidesQuery({ q, categoryId: cat || undefined }));
  const byId = new Map(cats.map((c) => [c.id, c]));

  return (
    <div>
      <h1 className="mb-4 text-3xl font-bold">🔎 Căutare</h1>
      <form onSubmit={(e) => { e.preventDefault(); navigate({ search: { q: text.trim() } }); }} className="mb-5 flex flex-wrap gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex: John Deere, grâu, vaci…" autoFocus
          className="min-w-48 flex-1 rounded-lg border border-input bg-card px-3 py-2 outline-none focus:border-primary" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-input bg-card px-3 py-2 text-sm">
          <option value="">Toate categoriile</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
        <button className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">Caută</button>
      </form>
      {res.isLoading && <p className="text-muted-foreground">Se caută…</p>}
      {res.isError && <p className="text-destructive">{(res.error as Error).message}</p>}
      {res.data && (res.data.length === 0 ? <EmptyState>Niciun ghid găsit.</EmptyState> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {res.data.map((g) => <GuideCard key={g.id} g={g} cat={byId.get(g.category_id)} />)}
        </div>
      ))}
    </div>
  );
}
