import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/harta")({
  head: () => ({ meta: [
    { title: "Hărți FS25 – FS GUIDE PRO" },
    { name: "description", content: "Hărțile din Farming Simulator 25." },
    { property: "og:title", content: "Hărți FS25 – FS GUIDE PRO" },
    { property: "og:description", content: "Hărțile din Farming Simulator 25." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/fs25/$categorie", params: { categorie: "harti" } });
  },
});
