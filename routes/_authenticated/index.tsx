import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { categoriesQuery, guidesQuery, settingsQuery } from "@/lib/queries";
import { EditPencil, HERO_DEFAULTS, SettingsEditDialog, type HeroKey } from "@/components/admin/InlineEdit";
import { Hero3D } from "@/components/three/Hero3D";
import { CategoryCard, EmptyState, GuideCard } from "@/components/GuideCard";

const FEATURED = ["tractoare-mici", "tractoare-medii", "tractoare-mari", "combine", "remorci", "utilaje"];

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Farming Simulator GUIDE PRO – Ghiduri FS25 în română" },
      { name: "description", content: "Ghiduri pentru tractoare, combine, utilaje, culturi și animale din Farming Simulator 25." },
      { property: "og:title", content: "Farming Simulator GUIDE PRO" },
      { property: "og:description", content: "Ghiduri complete FS25 în limba română." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery()),
      context.queryClient.ensureQueryData(guidesQuery({ limit: 6 })),
      context.queryClient.ensureQueryData(settingsQuery()),
    ]),
  component: Home,
});

function Home() {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: recent } = useSuspenseQuery(guidesQuery({ limit: 6 }));
  const byId = new Map(cats.map((c) => [c.id, c]));
  const { data: settings } = useSuspenseQuery(settingsQuery());
  const t = (k: HeroKey) => settings[k] || HERO_DEFAULTS[k];
  const [editKeys, setEditKeys] = useState<{ keys: HeroKey[]; title: string } | null>(null);
  const featured = FEATURED.map((s) => cats.find((c) => c.slug === s)).filter(Boolean) as typeof cats;

  return (
    <div className="space-y-10">
      {editKeys && <SettingsEditDialog key={editKeys.keys.join()} keys={editKeys.keys} title={editKeys.title} values={settings} open onOpenChange={(o) => !o && setEditKeys(null)} />}
      <Hero3D heroColor={t("hero_tractor_color")} video={{ url: settings["hero_video_url"] ?? "", youtube: settings["hero_youtube"] ?? "", autoplay: t("hero_video_autoplay") === "1", loop: t("hero_video_loop") === "1", muted: t("hero_video_muted") === "1" }} overlay={
        <div className="absolute right-3 top-20 z-20 flex flex-col gap-2 md:top-4">
          <EditPencil label="Editează video fundal" onClick={() => setEditKeys({ keys: ["hero_video_url", "hero_youtube", "hero_video_autoplay", "hero_video_loop", "hero_video_muted"], title: "✏️ Video fundal" })} />
          <EditPencil label="Editează tractorul 3D" onClick={() => setEditKeys({ keys: ["hero_tractor_color"], title: "✏️ Tractorul 3D" })} />
        </div>
      }>
        <p className="glass rounded-full px-4 py-1 text-xs uppercase tracking-[0.3em]">{t("hero_tagline")}</p>
        <h1 className="mt-4 text-5xl font-bold leading-none md:text-7xl">
          <span className="title-3d">{t("hero_title1")}</span><br />
          <span className="title-3d-neon">{t("hero_title2")}</span>{" "}
          <EditPencil label="Editează titlul și descrierea" className="align-middle" onClick={() => setEditKeys({ keys: ["hero_tagline", "hero_title1", "hero_title2", "hero_subtitle"], title: "✏️ Titlu și descriere" })} />
        </h1>
        <p className="mx-auto mt-4 max-w-md md:mx-0 text-foreground/85">{t("hero_subtitle")}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-4 md:justify-start">
          <Link to="/fs25" className="btn-3d rounded-2xl bg-primary px-8 py-3.5 font-display text-xl font-bold tracking-wider text-primary-foreground">▶ START</Link>
          <Link to="/fs25/$categorie" params={{ categorie: "incepatori" }} className="glass rounded-2xl px-6 py-3.5 font-semibold transition-transform hover:-translate-y-1 active:translate-y-0.5">📘 Începători</Link>
        </div>
      </Hero3D>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">{t("home_categories_title")} <EditPencil label="Editează titlul secțiunii" onClick={() => setEditKeys({ keys: ["home_categories_title"], title: "✏️ Titlu secțiune" })} /></h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => <CategoryCard key={c.id} c={c} />)}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-bold">{t("home_recent_title")} <EditPencil label="Editează titlul secțiunii" onClick={() => setEditKeys({ keys: ["home_recent_title"], title: "✏️ Titlu secțiune" })} /></h2>
          <Link to="/cautare" search={{ q: "" }} className="text-sm text-primary">Vezi toate →</Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState>Încă nu există ghiduri publicate. Administratorul le poate adăuga din panoul de administrare.</EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((g) => <GuideCard key={g.id} g={g} cat={byId.get(g.category_id)} />)}
          </div>
        )}
      </section>
    </div>
  );
}
