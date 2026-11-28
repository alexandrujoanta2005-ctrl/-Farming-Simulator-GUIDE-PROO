import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/utilaje")({
  head: () => ({ meta: [
    { title: "Utilaje FS25 – FS GUIDE PRO" },
    { name: "description", content: "Catalogul utilajelor Farming Simulator 25." },
    { property: "og:title", content: "Utilaje FS25 – FS GUIDE PRO" },
    { property: "og:description", content: "Catalogul utilajelor Farming Simulator 25." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/fs25/$categorie", params: { categorie: "utilaje" } });
  },
});
