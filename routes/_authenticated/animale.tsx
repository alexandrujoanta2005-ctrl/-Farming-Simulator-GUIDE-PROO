import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/animale")({
  head: () => ({ meta: [
    { title: "Animale FS25 – FS GUIDE PRO" },
    { name: "description", content: "Ghiduri pentru animalele din Farming Simulator 25." },
    { property: "og:title", content: "Animale FS25 – FS GUIDE PRO" },
    { property: "og:description", content: "Ghiduri pentru animalele din Farming Simulator 25." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/fs25/$categorie", params: { categorie: "animale" } });
  },
});
