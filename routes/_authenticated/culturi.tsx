import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/culturi")({
  head: () => ({ meta: [
    { title: "Culturi FS25 – FS GUIDE PRO" },
    { name: "description", content: "Ghiduri pentru culturile din Farming Simulator 25." },
    { property: "og:title", content: "Culturi FS25 – FS GUIDE PRO" },
    { property: "og:description", content: "Ghiduri pentru culturile din Farming Simulator 25." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/fs25/$categorie", params: { categorie: "culturi" } });
  },
});
