import { createFileRoute, Link } from "@tanstack/react-router";

const GAMES = [
  { name: "Farming Simulator 25", year: 2024, active: true },
  { name: "Farming Simulator 22", year: 2021, active: false },
  { name: "Farming Simulator 19", year: 2018, active: false },
  { name: "Farming Simulator 17", year: 2016, active: false },
];

export const Route = createFileRoute("/_authenticated/toate")({
  head: () => ({
    meta: [
      { title: "Toate Farming-urile – FS GUIDE PRO" },
      { name: "description", content: "Toate edițiile Farming Simulator și ghidurile disponibile." },
      { property: "og:title", content: "Toate Farming-urile – FS GUIDE PRO" },
      { property: "og:description", content: "Toate edițiile Farming Simulator." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Toate Farming-urile</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {GAMES.map((g) =>
          g.active ? (
            <Link key={g.name} to="/fs25" className="farm-card p-5">
              <p className="text-xs text-primary">● Ghiduri disponibile</p>
              <h2 className="text-2xl font-bold">{g.name}</h2>
              <p className="text-sm text-muted-foreground">Lansat în {g.year}</p>
            </Link>
          ) : (
            <div key={g.name} className="rounded-xl border border-border/40 bg-card/50 p-5 opacity-70">
              <p className="text-xs text-muted-foreground">Ghiduri în curând</p>
              <h2 className="text-2xl font-bold">{g.name}</h2>
              <p className="text-sm text-muted-foreground">Lansat în {g.year}</p>
            </div>
          ),
        )}
      </div>
    </div>
  ),
});
