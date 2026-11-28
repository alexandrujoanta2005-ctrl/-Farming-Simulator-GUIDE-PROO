import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { categoriesQuery, isAdminQuery, isSecondaryAdminQuery } from "@/lib/queries";
import { isMachineSlug } from "@/lib/community-rules";
import { deleteCategory, deleteGuide, saveGuide, saveSettings, updateCategory } from "@/lib/admin.functions";
import { removeImage, uploadFile, uploadImage, youtubeId } from "@/lib/upload";
import { IconCropper } from "./IconCropper";
import type { Category, Guide } from "@/lib/types";
import { specFieldsFor } from "@/lib/specFields";

const input = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary";
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Eroare necunoscută");

export function useIsAdmin() {
  return useQuery(isAdminQuery()).data === true;
}

function useRefresh() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries();
}

/** Pencil button; renders nothing for non-admins. Stops clicks reaching parent links. */
export function EditPencil({ onClick, label, className = "" }: { onClick: () => void; label: string; className?: string }) {
  const isAdmin = useIsAdmin();
  if (!isAdmin) return null;
  return (
    <button type="button" aria-label={label} title={label}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
      className={`btn-3d pointer-events-auto z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-base text-primary-foreground shadow-lg ${className}`}>
      ✏️
    </button>
  );
}

function PhotoField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
      <p className="text-sm font-semibold">Fotografie</p>
      {value && <img src={value} alt="Previzualizare" className="max-h-44 rounded-lg border border-border object-cover" />}
      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer rounded-lg bg-secondary px-3 py-2 text-sm font-semibold">
          {busy ? "Se încarcă…" : value ? "Schimbă fotografia" : "📷 Încarcă fotografie"}
          <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={async (e) => {
            const file = e.target.files?.[0]; e.target.value = "";
            if (!file) return;
            setBusy(true);
            try { onChange(await uploadImage(file)); toast.success("Fotografie încărcată"); }
            catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
          }} />
        </label>
        {value && <Button type="button" size="sm" variant="outline" onClick={() => onChange("")}>Șterge fotografia</Button>}
      </div>
    </div>
  );
}

function Shell({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function GalleryField({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
      <p className="text-sm font-semibold">Galerie foto ({value.length})</p>
      {value.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {value.map((u, i) => (
            <div key={u} className="relative">
              <img src={u} alt={`Foto ${i + 1}`} className="h-16 w-full rounded object-cover" />
              <button type="button" aria-label="Elimină fotografia" onClick={() => onChange(value.filter((x) => x !== u))}
                className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-destructive text-xs text-destructive-foreground">×</button>
            </div>
          ))}
        </div>
      )}
      <label className="inline-block cursor-pointer rounded-lg bg-secondary px-3 py-2 text-sm font-semibold">
        {busy ? "Se încarcă…" : "➕ Adaugă fotografii"}
        <input type="file" accept="image/*" multiple className="hidden" disabled={busy} onChange={async (e) => {
          const files = Array.from(e.target.files ?? []); e.target.value = "";
          if (!files.length) return;
          setBusy(true);
          try { const urls: string[] = []; for (const f of files) urls.push(await uploadImage(f)); onChange([...value, ...urls]); toast.success("Fotografii încărcate"); }
          catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
        }} />
      </label>
    </div>
  );
}

function Area({ label, value, onChange, rows = 3, hint }: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-semibold">{label}</span>
      <textarea rows={rows} placeholder={hint} value={value} onChange={(e) => onChange(e.target.value)} className={input} />
    </label>
  );
}

export function AddIncludedMachineButton({ name, type }: { name: string; type?: string | undefined }) {
  const isAdmin = useIsAdmin();
  const [open, setOpen] = useState(false);
  if (!isAdmin) return null;
  return (
    <>
      <button type="button" aria-label={`Adaugă ${name}`} onClick={() => setOpen(true)} className="ml-auto shrink-0 rounded-full bg-primary/15 px-2 py-1 text-sm text-primary hover:bg-primary/30">✏️</button>
      {open && <GuideEditDialog prefillTitle={name} prefillSummary={type} open={open} onOpenChange={setOpen} />}
    </>
  );
}

export function GuideEditDialog({ g, defaultCategoryId, prefillTitle, prefillSummary, open, onOpenChange }: { g?: Guide | undefined; defaultCategoryId?: string | undefined; prefillTitle?: string | undefined; prefillSummary?: string | undefined; open: boolean; onOpenChange: (o: boolean) => void }) {
  const cats = useQuery(categoriesQuery());
  const isAdmin = useIsAdmin();
  const isSecondary = useQuery(isSecondaryAdminQuery()).data === true;
  const save = useServerFn(saveGuide);
  const del = useServerFn(deleteGuide);
  const refresh = useRefresh();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    title: g?.title ?? prefillTitle ?? "", summary: g?.summary ?? prefillSummary ?? "", content: g?.content ?? "", brand: g?.brand ?? "", horsepower: g?.horsepower?.toString() ?? "",
    difficulty: g?.difficulty ?? "începător", image_url: g?.image_url ?? "", category_id: g?.category_id ?? defaultCategoryId ?? "", price: g?.price?.toString() ?? "",
    game: g?.game ?? "FS25", mod_link: g?.mod_link ?? "", specs: g?.specs ?? "", published: g?.published ?? true,
    gallery: g?.gallery ?? [], pros: g?.pros ?? "", cons: g?.cons ?? "", good_for: g?.good_for ?? "", activities: g?.activities ?? "", tips: g?.tips ?? "",
    attributes: (g?.attributes as Record<string, string> | null) ?? {},
  });
  const slug = cats.data?.find((c) => c.id === f.category_id)?.slug;
  const fields = specFieldsFor(slug);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      const attributes = Object.fromEntries(Object.entries(f.attributes).filter(([, v]) => v.trim()));
      await save({ data: {
        id: g?.id, title: f.title, summary: f.summary, content: f.content, brand: f.brand,
        horsepower: f.horsepower ? Number(f.horsepower) : null, difficulty: f.difficulty as "începător",
        image_url: f.image_url.trim() || null, category_id: f.category_id, price: f.price ? Number(f.price) : null,
        game: f.game, mod_link: f.mod_link.trim() || null, specs: f.specs, published: f.published,
        gallery: f.gallery, pros: f.pros, cons: f.cons, good_for: f.good_for, activities: f.activities, tips: f.tips, attributes,
      } });
      toast.success(g ? "Salvat" : "Adăugat"); await refresh(); onOpenChange(false);
    } catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  return (
    <Shell open={open} onOpenChange={onOpenChange} title={g ? "✏️ Editează" : "+ Adaugă element"}>
      <form onSubmit={submit} className="space-y-3">
        <select required value={f.category_id} onChange={(e) => set("category_id", e.target.value)} className={input} aria-label="Categorie">
          <option value="">Alege categoria…</option>
          {cats.data?.filter(c => isAdmin || (isSecondary && isMachineSlug(c.slug))).map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
        <input required placeholder="Nume complet" value={f.title} onChange={(e) => set("title", e.target.value)} className={input} />
        <input placeholder="Rezumat scurt (apare pe card)" value={f.summary} onChange={(e) => set("summary", e.target.value)} className={input} />
        <div className="grid grid-cols-3 gap-2">
          <input placeholder="Marcă" value={f.brand} onChange={(e) => set("brand", e.target.value)} className={input} />
          <input type="number" min={0} placeholder="CP" value={f.horsepower} onChange={(e) => set("horsepower", e.target.value)} className={input} />
          <input type="number" min={0} placeholder="Preț €" value={f.price} onChange={(e) => set("price", e.target.value)} className={input} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select value={f.difficulty} onChange={(e) => set("difficulty", e.target.value)} className={input} aria-label="Dificultate">
            <option value="începător">Începător</option><option value="mediu">Mediu</option><option value="avansat">Avansat</option>
          </select>
          <select value={f.game} onChange={(e) => set("game", e.target.value)} className={input} aria-label="Versiune joc">
            {["FS25", "FS22", "FS19", "FS17", "FS22 + FS25"].map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
        {fields.length > 0 && (
          <div className="space-y-2 rounded-lg border border-border p-3">
            <p className="text-sm font-semibold">Specificații</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {fields.map((fd) => fd.multiline ? (
                <textarea key={fd.key} rows={5} placeholder={fd.label} aria-label={fd.label} value={f.attributes[fd.key] ?? ""}
                  onChange={(e) => set("attributes", { ...f.attributes, [fd.key]: e.target.value })} className={`${input} sm:col-span-2`} />
              ) : (
                <input key={fd.key} placeholder={fd.label} aria-label={fd.label} value={f.attributes[fd.key] ?? ""}
                  onChange={(e) => set("attributes", { ...f.attributes, [fd.key]: e.target.value })} className={input} />
              ))}
            </div>
          </div>
        )}
        <PhotoField value={f.image_url} onChange={(v) => set("image_url", v)} />
        <GalleryField value={f.gallery} onChange={(v) => set("gallery", v)} />
        <Area label="Descriere" rows={5} value={f.content} onChange={(v) => set("content", v)} />
        <Area label="Avantaje" hint="Câte unul pe rând" value={f.pros} onChange={(v) => set("pros", v)} />
        <Area label="Dezavantaje" hint="Câte unul pe rând" value={f.cons} onChange={(v) => set("cons", v)} />
        <Area label="La ce este bun" value={f.good_for} onChange={(v) => set("good_for", v)} />
        <Area label="Activități recomandate" hint="Ex: arat, cultivat, semănat, transport — câte una pe rând" value={f.activities} onChange={(v) => set("activities", v)} />
        <Area label="Alte specificații" hint="Ex: Anvelope: 710/70 R42" value={f.specs} onChange={(v) => set("specs", v)} />
        <Area label="Recomandări și informații suplimentare" value={f.tips} onChange={(v) => set("tips", v)} />
        <input type="url" placeholder="Link mod / descărcare (https://…)" value={f.mod_link} onChange={(e) => set("mod_link", e.target.value)} className={input} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} /> Publicat (debifează pentru draft)</label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy}>{busy ? "Se salvează…" : "Salvează"}</Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Anulează</Button>
          {g && isAdmin && <Button type="button" variant="destructive" disabled={busy} onClick={async () => {
            if (!confirm(`Ștergi „${g.title}”?`)) return;
            setBusy(true);
            try { await del({ data: { id: g.id } }); for (const u of [g.image_url, ...g.gallery]) if (u) await removeImage(u); toast.success("Șters"); await refresh(); onOpenChange(false); }
            catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
          }}>Șterge</Button>}
        </div>
      </form>
    </Shell>
  );
}

/** Admin-only "+ Adaugă" button that opens the create dialog. */
export function AddGuideButton({ categoryId }: { categoryId?: string | undefined }) {
  const isAdmin = useIsAdmin();
  const secondary = useQuery(isSecondaryAdminQuery()).data === true;
  const cats = useQuery(categoriesQuery());
  const [open, setOpen] = useState(false);
  if (!isAdmin && !(secondary && (!categoryId || isMachineSlug(cats.data?.find(c => c.id === categoryId)?.slug)))) return null;
  return (
    <>
      <Button className="btn-3d" onClick={() => setOpen(true)}>+ Adaugă</Button>
      {open && <GuideEditDialog defaultCategoryId={categoryId} open={open} onOpenChange={setOpen} />}
    </>
  );
}

export function CategoryEditDialog({ c, open, onOpenChange }: { c: Category; open: boolean; onOpenChange: (o: boolean) => void }) {
  const save = useServerFn(updateCategory);
  const del = useServerFn(deleteCategory);
  const refresh = useRefresh();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: c.name, emoji: c.emoji, description: c.description, image_url: c.image_url ?? "" });
  return (
    <Shell open={open} onOpenChange={onOpenChange} title="✏️ Editează categoria">
      <form className="space-y-3" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true);
        try { await save({ data: { id: c.id, ...f, image_url: f.image_url || null } }); toast.success("Categorie salvată"); await refresh(); onOpenChange(false); }
        catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
      }}>
        <div className="grid grid-cols-[4rem_1fr] gap-2">
          <input value={f.emoji} onChange={(e) => setF({ ...f, emoji: e.target.value })} className={input} aria-label="Emoji" />
          <input required placeholder="Nume" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} />
        </div>
        <textarea rows={3} placeholder="Descriere" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className={input} />
        <IconField value={f.image_url} emoji={f.emoji} onChange={(v) => setF((p) => ({ ...p, image_url: v }))} />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy}>{busy ? "Se salvează…" : "Salvează"}</Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Anulează</Button>
          <Button type="button" variant="destructive" disabled={busy} onClick={async () => {
            if (!confirm(`Ștergi categoria „${c.name}” și toate elementele ei?`)) return;
            setBusy(true);
            try { await del({ data: { id: c.id } }); toast.success("Categorie ștearsă"); await refresh(); onOpenChange(false); }
            catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
          }}>Șterge</Button>
        </div>
      </form>
    </Shell>
  );
}

export const HERO_DEFAULTS = {
  hero_tagline: "🌾 Ghidul tău pentru FS25",
  hero_title1: "Farming Simulator",
  hero_title2: "GUIDE PRO",
  hero_subtitle: "Tractoare, combine, culturi, animale și hărți — totul explicat clar, în română.",
  hero_tractor_color: "#2f8f2f",
  hero_video_url: "",
  hero_youtube: "",
  hero_video_autoplay: "1",
  hero_video_loop: "1",
  hero_video_muted: "1",
  home_categories_title: "Categorii populare",
  home_recent_title: "Ghiduri editate recent",
};
export type HeroKey = keyof typeof HERO_DEFAULTS;

const LABELS: Record<HeroKey, string> = {
  hero_tagline: "Eticheta de sus", hero_title1: "Titlu (rândul 1)", hero_title2: "Titlu neon (rândul 2)",
  hero_subtitle: "Descrierea principală", hero_tractor_color: "Culoarea tractorului 3D",
  hero_video_url: "Videoclip MP4", hero_youtube: "Link YouTube", hero_video_autoplay: "Redare automată",
  hero_video_loop: "În buclă (loop)", hero_video_muted: "Fără sunet",
  home_categories_title: "Titlul secțiunii categorii", home_recent_title: "Titlul secțiunii ghiduri",
};

export function SettingsEditDialog({ keys, values, open, onOpenChange, title }: { keys: HeroKey[]; values: Record<string, string>; open: boolean; onOpenChange: (o: boolean) => void; title: string }) {
  const save = useServerFn(saveSettings);
  const refresh = useRefresh();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<Record<string, string>>(() => Object.fromEntries(keys.map((k) => [k, values[k] ?? HERO_DEFAULTS[k]])));
  return (
    <Shell open={open} onOpenChange={onOpenChange} title={title}>
      <form className="space-y-3" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true);
        try { await save({ data: { entries: f } }); toast.success("Salvat"); await refresh(); onOpenChange(false); }
        catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
      }}>
        {keys.includes("hero_video_url") && <VideoSection f={f} setF={setF} />}
        {keys.filter((k) => !k.startsWith("hero_video") && k !== "hero_youtube").map((k) => (
          <label key={k} className="block space-y-1 text-sm">
            <span className="font-semibold">{LABELS[k]}</span>
            {k === "hero_tractor_color" ? (
              <input type="color" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="h-10 w-20 rounded border border-input bg-background" />
            ) : k === "hero_subtitle" ? (
              <textarea rows={3} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={input} />
            ) : (
              <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={input} />
            )}
          </label>
        ))}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>{busy ? "Se salvează…" : "Salvează"}</Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Anulează</Button>
        </div>
      </form>
    </Shell>
  );
}

function VideoSection({ f, setF }: { f: Record<string, string>; setF: React.Dispatch<React.SetStateAction<Record<string, string>>> }) {
  const [busy, setBusy] = useState(false);
  const yt = f["hero_youtube"] ? youtubeId(f["hero_youtube"]) : null;
  const flag = (k: string) => f[k] === "1";
  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <p className="text-sm font-semibold">🎬 Video fundal</p>
      {f["hero_video_url"] ? (
        <video src={f["hero_video_url"]} controls muted playsInline className="w-full rounded-lg border border-border" />
      ) : yt ? (
        <iframe title="Previzualizare YouTube" src={`https://www.youtube.com/embed/${yt}`} className="aspect-video w-full rounded-lg border border-border" allow="autoplay; encrypted-media" />
      ) : <p className="text-xs text-muted-foreground">Fără video — se afișează scena 3D.</p>}
      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer rounded-lg bg-secondary px-3 py-2 text-sm font-semibold">
          {busy ? "Se încarcă videoclipul…" : "📹 Încarcă MP4"}
          <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" disabled={busy} onChange={async (e) => {
            const file = e.target.files?.[0]; e.target.value = "";
            if (!file) return;
            setBusy(true);
            try { const url = await uploadFile(file, file.name, "video"); setF((p) => ({ ...p, hero_video_url: url, hero_youtube: "" })); toast.success("Videoclip încărcat — apasă Salvează"); }
            catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
          }} />
        </label>
        {(f["hero_video_url"] || f["hero_youtube"]) && (
          <Button type="button" size="sm" variant="outline" onClick={() => setF((p) => ({ ...p, hero_video_url: "", hero_youtube: "" }))}>Șterge video (revino la fundal normal)</Button>
        )}
      </div>
      <input placeholder="sau link YouTube (https://youtube.com/watch?v=…)" value={f["hero_youtube"] ?? ""}
        onChange={(e) => setF((p) => ({ ...p, hero_youtube: e.target.value, hero_video_url: e.target.value ? "" : p["hero_video_url"] ?? "" }))} className={input} />
      {f["hero_youtube"] && !yt && <p className="text-xs text-destructive">Link YouTube invalid.</p>}
      <div className="flex flex-wrap gap-4 text-sm">
        {(["hero_video_autoplay", "hero_video_loop", "hero_video_muted"] as const).map((k) => (
          <label key={k} className="flex items-center gap-2">
            <input type="checkbox" checked={flag(k)} onChange={(e) => setF((p) => ({ ...p, [k]: e.target.checked ? "1" : "0" }))} /> {LABELS[k]}
          </label>
        ))}
      </div>
    </div>
  );
}

function IconField({ value, emoji, onChange }: { value: string; emoji: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<File | null>(null);
  const upload = async (b: Blob, name: string) => {
    setBusy(true); setPending(null);
    try { onChange(await uploadFile(b, name, "image")); toast.success("Iconiță încărcată — apasă Salvează"); }
    catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
      <p className="text-sm font-semibold">🖼️ Iconiță</p>
      <div className="flex items-center gap-3">
        <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-secondary">
          {value ? <img src={value} alt="Previzualizare iconiță" className="h-full w-full object-cover" /> : <span className="text-4xl">{emoji}</span>}
        </span>
        <label className="cursor-pointer rounded-lg bg-secondary px-3 py-2 text-sm font-semibold">
          {busy ? "Se încarcă…" : "Încarcă imagine (PNG, JPG, WEBP, SVG)"}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" disabled={busy} onChange={(e) => {
            const file = e.target.files?.[0]; e.target.value = "";
            if (!file) return;
            if (file.type === "image/svg+xml") void upload(file, file.name); else setPending(file);
          }} />
        </label>
        {value && <Button type="button" size="sm" variant="outline" onClick={() => onChange("")}>Folosește emoji</Button>}
      </div>
      {pending && <IconCropper file={pending} onCancel={() => setPending(null)} onDone={(b) => void upload(b, "icon.png")} />}
    </div>
  );
}
