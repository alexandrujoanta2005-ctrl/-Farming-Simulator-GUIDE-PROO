import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { categoriesQuery, guideQuery, guidesQuery } from "@/lib/queries";
import { GuideCard } from "@/components/GuideCard";
import { dlcItems, dlcsForMachine, sameMachine } from "@/lib/dlc";
import { AddIncludedMachineButton, EditPencil, GuideEditDialog } from "@/components/admin/InlineEdit";
import { lines, specFieldsFor } from "@/lib/specFields";
import { youtubeId } from "@/lib/upload";

export const Route = createFileRoute("/_authenticated/ghid/$id")({
  loader: async ({ context, params }) => {
    if (!/^[0-9a-f-]{36}$/i.test(params.id)) throw notFound();
    const [g] = await Promise.all([
      context.queryClient.ensureQueryData(guideQuery(params.id)),
      context.queryClient.ensureQueryData(categoriesQuery()),
      context.queryClient.ensureQueryData(guidesQuery({ limit: 1000 })),
    ]);
    if (!g) throw notFound();
    return { title: g.title, summary: g.summary, image: g.image_url };
  },
  head: ({ loaderData }) => {
    const meta = [
      { title: loaderData ? `${loaderData.title} | FS GUIDE PRO` : "Ghid indisponibil" },
      { name: "description", content: loaderData?.summary || "Ghid Farming Simulator 25" },
      { property: "og:title", content: loaderData?.title ?? "Ghid FS25" },
      { property: "og:description", content: loaderData?.summary || "Ghid Farming Simulator 25" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (loaderData?.image?.startsWith("https://")) {
      meta.push({ property: "og:image", content: loaderData.image }, { name: "twitter:image", content: loaderData.image });
    }
    return { meta };
  },
  component: GuidePage,
});

function GuidePage() {
  const { id } = Route.useParams();
  const { data: g } = useSuspenseQuery(guideQuery(id));
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const [edit, setEdit] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const { data: all } = useSuspenseQuery(guidesQuery({ limit: 1000 }));
  if (!g) return null;
  const cat = cats.find((c) => c.id === g.category_id);
  const attrs = (g.attributes ?? {}) as Record<string, string>;
  const fields = specFieldsFor(cat?.slug);
  const isDlc = cat?.slug === "dlc";
  const dlcCat = cats.find((c) => c.slug === "dlc");
  const dlcs = dlcCat ? all.filter((x) => x.category_id === dlcCat.id) : [];
  const partOf = isDlc ? [] : dlcsForMachine(g, dlcs);
  const catById = new Map(cats.map((c) => [c.id, c]));
  const machines = all.filter((x) => x.category_id !== dlcCat?.id);
  const items = isDlc ? dlcItems(g).map((i) => ({ ...i, match: machines.find((m) => sameMachine(i.name, m.title)) })) : [];
  const HIDE = isDlc ? new Set(["trailer", "continut", "utilaje_incluse", "harti_incluse", "link_oficial", "data_iso"]) : new Set(["trailer"]);
  const known = new Set(fields.map((f) => f.key));
  const specRows: [string, string][] = [
    ...(g.brand ? [["Marcă", g.brand] as [string, string]] : []),
    ...(g.horsepower ? [["Putere", `${g.horsepower} CP`] as [string, string]] : []),
    ...(g.price != null ? [["Preț în joc", `${g.price.toLocaleString("ro-RO")} €`] as [string, string]] : []),
    ["Compatibil", g.game],
    ...fields.filter((f) => attrs[f.key] && !HIDE.has(f.key)).map((f) => [f.label.replace(/ \(.*\)$/, ""), attrs[f.key]!] as [string, string]),
    ...Object.entries(attrs).filter(([k, v]) => !known.has(k) && !HIDE.has(k) && v),
  ];
  const main = photo ?? g.image_url;
  const photos = [g.image_url, ...g.gallery].filter((x): x is string => !!x);
  return (
    <article className="mx-auto max-w-4xl space-y-6">
      {edit && <GuideEditDialog g={g} open={edit} onOpenChange={setEdit} />}
      <div>
        {cat && <Link to="/fs25/$categorie" params={{ categorie: cat.slug }} className="text-sm text-muted-foreground hover:text-primary">← {cat.emoji} {cat.name}</Link>}
        <div className="mt-2 flex items-start justify-between gap-3">
          <h1 className="text-4xl font-bold leading-tight">{g.title}</h1>
          <EditPencil label="Editează" onClick={() => setEdit(true)} />
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span>🎯 {g.difficulty}</span>
          {!g.published && <span className="text-destructive">📝 Draft</span>}
          <span>🕒 Actualizat {new Date(g.updated_at).toLocaleDateString("ro-RO")}</span>
        </div>
      </div>
      {main && <img src={main} alt={g.title} className="aspect-video w-full rounded-2xl border border-border bg-secondary/40 object-contain shadow-[var(--glow)]" />}
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((u, i) => (
            <button key={u} type="button" onClick={() => setPhoto(u)} aria-label={`Fotografia ${i + 1}`}
              className={`shrink-0 overflow-hidden rounded-lg border-2 ${u === main ? "border-primary" : "border-transparent"}`}>
              <img src={u} alt="" loading="lazy" className="h-20 w-28 object-cover" />
            </button>
          ))}
        </div>
      )}
      {attrs["trailer"] && youtubeId(attrs["trailer"]) && (
        <iframe title={`Trailer ${g.title}`} src={`https://www.youtube.com/embed/${youtubeId(attrs["trailer"])}`} allow="encrypted-media; fullscreen" allowFullScreen loading="lazy"
          className="aspect-video w-full rounded-2xl border border-border" />
      )}
      {g.summary && <p className="text-lg text-muted-foreground">{g.summary}</p>}
      <section className="farm-card overflow-hidden">
        <h2 className="border-b border-border px-5 py-3 text-xl font-bold">⚙️ Specificații</h2>
        <dl className="grid sm:grid-cols-2">
          {specRows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-border/50 px-5 py-2.5 text-sm">
              <dt className="text-muted-foreground">{k}</dt><dd className="text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        {g.specs && <p className="whitespace-pre-wrap px-5 py-3 text-sm">{g.specs}</p>}
      </section>
      {partOf.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {partOf.map((d) => <Link key={d.id} to="/ghid/$id" params={{ id: d.id }} className="rounded-full border border-primary bg-primary/15 px-3 py-1 text-sm font-semibold text-primary">📦 DLC: {d.title}</Link>)}
        </div>
      )}
      <Section title="📖 Descriere" text={g.content || "Conținut în curs de redactare."} />
      {(g.pros || g.cons) && (
        <div className="grid gap-4 md:grid-cols-2">
          <List title="✅ Avantaje" items={lines(g.pros)} tone="text-success" />
          <List title="⚠️ Dezavantaje" items={lines(g.cons)} tone="text-destructive" />
        </div>
      )}
      {isDlc && attrs["continut"] && <List title="🎁 Conținut inclus" items={lines(attrs["continut"])} tone="text-primary" />}
      {isDlc && attrs["harti_incluse"] && <Section title="🗺️ Hărți incluse" text={attrs["harti_incluse"]} />}
      {isDlc && items.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl font-bold">🚜 Utilaje incluse ({items.length})</h2>
          {items.some((i) => i.match) && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.filter((i) => i.match).map((i) => <GuideCard key={i.match!.id} g={i.match!} cat={catById.get(i.match!.category_id)} />)}
            </div>
          )}
          {items.some((i) => !i.match) && (
            <div className="grid gap-2 sm:grid-cols-2">
              {items.filter((i) => !i.match).map((i) => (
                <div key={i.name} className="farm-card flex items-center gap-3 p-3">
                  <span className="text-2xl">🚜</span>
                  <span className="min-w-0"><span className="block font-semibold leading-tight">{i.name}</span>{i.type && <span className="block text-xs text-muted-foreground">{i.type}</span>}</span>
                  <AddIncludedMachineButton name={i.name} type={i.type} />
                </div>
              ))}
            </div>
          )}
          {items.some((i) => !i.match) && <p className="text-xs text-muted-foreground">Utilajele fără fotografie nu au încă pagină proprie în catalog; administratorul le poate adăuga, iar ele apar automat aici după nume.</p>}
        </section>
      )}
      {g.good_for && <Section title="🎯 La ce este bun" text={g.good_for} />}
      {g.activities && (
        <section className="farm-card p-5">
          <h2 className="mb-3 text-xl font-bold">🚜 Activități recomandate</h2>
          <div className="flex flex-wrap gap-2">{lines(g.activities).flatMap((l) => l.split(",")).map((a) => a.trim()).filter(Boolean).map((a) => <span key={a} className="rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground">{a}</span>)}</div>
        </section>
      )}
      {g.tips && <Section title="💡 Recomandări și informații suplimentare" text={g.tips} />}
      {isDlc && attrs["link_oficial"] && <a href={attrs["link_oficial"]} target="_blank" rel="noopener noreferrer" className="btn-3d mr-3 inline-block rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground">🔗 Pagina oficială a DLC-ului</a>}
      {g.mod_link && <a href={g.mod_link} target="_blank" rel="noopener noreferrer" className="btn-3d inline-block rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground">⬇️ Descarcă modul</a>}
    </article>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  return <section className="farm-card p-5"><h2 className="mb-2 text-xl font-bold">{title}</h2><p className="whitespace-pre-wrap leading-relaxed">{text}</p></section>;
}

function List({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <section className="farm-card p-5">
      <h2 className={`mb-2 text-xl font-bold ${tone}`}>{title}</h2>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">—</p> : <ul className="list-disc space-y-1 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul>}
    </section>
  );
}
