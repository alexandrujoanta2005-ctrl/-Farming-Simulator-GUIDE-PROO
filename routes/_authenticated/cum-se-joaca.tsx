import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/cum-se-joaca")({
  head: () => ({ meta: [
    { title: "Cum se joacă – FS GUIDE PRO" },
    { name: "description", content: "Ghiduri pas cu pas: cum se joacă Farming Simulator, sfaturi pentru începători și explicații." },
    { property: "og:title", content: "Cum se joacă – FS GUIDE PRO" },
    { property: "og:description", content: "Ghiduri pas cu pas pentru Farming Simulator." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/fs25/$categorie", params: { categorie: "incepatori" } });
  },
});
