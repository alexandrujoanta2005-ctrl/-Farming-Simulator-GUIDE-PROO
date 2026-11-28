import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Tilt } from "./Tilt";
import { CategoryEditDialog, EditPencil, GuideEditDialog } from "./admin/InlineEdit";
import type { Category, Guide } from "@/lib/types";
import { useFavorites } from "@/lib/favorites";

export function GuideCard({ g, cat }: { g: Guide; cat?: Category | undefined }) {
  const [edit, setEdit] = useState(false);
  const { isFav, toggle } = useFavorites();
  return (
    <div className="relative h-full">
    <EditPencil label={`Editează ${g.title}`} onClick={() => setEdit(true)} className="absolute right-2 top-2" />
    {edit && <GuideEditDialog g={g} open={edit} onOpenChange={setEdit} />}
    <button type="button" onClick={() => toggle(g.id)} aria-label={isFav(g.id) ? "Scoate din favorite" : "Adaugă la favorite"} aria-pressed={isFav(g.id)}
      className="absolute left-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/80 text-lg backdrop-blur">
      {isFav(g.id) ? "★" : "☆"}
    </button>
    <Tilt max={8}>
    <Link to="/ghid/$id" params={{ id: g.id }} className="farm-card block h-full overflow-hidden">
      {g.image_url && <img src={g.image_url} alt={g.title} loading="lazy" decoding="async" className="aspect-[16/10] w-full bg-secondary/40 object-contain" />}
      <div className="p-4">
        <div className="mb-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
          {cat && <span>{cat.emoji} {cat.name}</span>}
          {g.brand && <span>· {g.brand}</span>}
          {g.horsepower ? <span>· {g.horsepower} CP</span> : null}
          {g.price != null && <span>· {g.price.toLocaleString("ro-RO")} €</span>}
          {!g.published && <span className="text-destructive">· Draft</span>}
        </div>
        <h3 className="text-lg font-bold leading-tight">{g.title}</h3>
        {g.summary && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{g.summary}</p>}
        <span className="mt-2 inline-block rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground">{g.difficulty}</span>
      </div>
    </Link>
    </Tilt>
    </div>
  );
}

export function CategoryCard({ c }: { c: Category }) {
  const [edit, setEdit] = useState(false);
  return (
    <div className="relative h-full">
    <EditPencil label={`Editează ${c.name}`} onClick={() => setEdit(true)} className="absolute right-2 top-2" />
    {edit && <CategoryEditDialog c={c} open={edit} onOpenChange={setEdit} />}
    <Tilt max={14}>
    <Link to="/fs25/$categorie" params={{ categorie: c.slug }} className="farm-card group flex h-full items-center gap-4 p-5">
      <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-secondary shadow-[inset_0_2px_0_oklch(1_0_0/0.08)] [transform-style:preserve-3d]">
        {c.image_url
          ? <img src={c.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />
          : <span className="pop-3d text-4xl transition-transform duration-500 group-hover:[transform:translateZ(60px)_rotateY(25deg)_scale(1.15)]">{c.emoji}</span>}
      </span>
      <div style={{ transform: "translateZ(24px)" }}>
        <h3 className="font-bold leading-tight">{c.name}</h3>
        <p className="text-xs text-muted-foreground">{c.description}</p>
      </div>
    </Link>
    </Tilt>
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="farm-card p-8 text-center text-muted-foreground">{children}</div>;
}
