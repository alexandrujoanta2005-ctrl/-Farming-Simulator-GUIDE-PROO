import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CROPS, MONTHS, inRange } from "@/lib/cropCalendar";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/calendar-recolte")({
  head: () => ({ meta: [
    { title: "Calendarul recoltelor FS25 – FS GUIDE PRO" },
    { name: "description", content: "Când se plantează și când se recoltează fiecare cultură în Farming Simulator 25." },
    { property: "og:title", content: "Calendarul recoltelor FS25" },
    { property: "og:description", content: "Lunile de plantare și recoltare pentru toate culturile din FS25." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: CalendarPage,
});

function CalendarPage() {
  const [month, setMonth] = useState<number | null>(null);
  return (
    <div className="space-y-4">
      <Link to="/fs25/$categorie" params={{ categorie: "incepatori" }} className="text-sm text-muted-foreground hover:text-primary">← Cum se joacă</Link>
      <h1 className="text-3xl font-bold">📅 Calendarul recoltelor</h1>
      <p className="text-muted-foreground">Perioadele de plantare și recoltare din calendarul jocului din fotografiile tale.</p>
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded-full bg-primary" /> Plantare</span>
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded-full bg-harvest" /> Recoltare</span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Button type="button" onClick={() => setMonth(null)} aria-pressed={month === null} variant={month === null ? "default" : "outline"} className="shrink-0">Toate</Button>
        {MONTHS.map((m, i) => (
          <Button key={m} type="button" onClick={() => setMonth(i)} aria-pressed={month === i} variant={month === i ? "default" : "outline"} className="shrink-0">{m}</Button>
        ))}
      </div>
      {month !== null && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="farm-card p-4"><h2 className="mb-2 font-bold text-primary">🌱 Plantezi în {MONTHS[month]}</h2>
            <p className="text-sm">{CROPS.filter((c) => inRange(c.plant, month)).map((c) => `${c.emoji} ${c.name}`).join(", ") || "Nimic"}</p></div>
          <div className="farm-card p-4"><h2 className="mb-2 font-bold text-harvest">🚜 Recoltezi în {MONTHS[month]}</h2>
            <p className="text-sm">{CROPS.filter((c) => inRange(c.harvest, month)).map((c) => `${c.emoji} ${c.name}`).join(", ") || "Nimic"}</p></div>
        </div>
      )}
      <div className="farm-card overflow-x-auto p-3">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[150px_repeat(12,1fr)] text-center text-xs font-bold text-muted-foreground">
            <span />{MONTHS.map((m, i) => <span key={m} className={month === i ? "text-primary" : ""}>{m}</span>)}
          </div>
          {CROPS.map((c) => (
            <div key={c.name} className="grid grid-cols-[150px_repeat(12,1fr)] items-center border-t border-border/50 py-1.5">
              <span className="truncate text-sm font-semibold">{c.emoji} {c.name}</span>
              {MONTHS.map((m, i) => (
                <span key={m} className={`flex flex-col gap-0.5 px-px ${month === i ? "bg-primary/10" : ""}`}>
                  <span className={`h-2 ${inRange(c.plant, i) ? "bg-primary" : ""}`} />
                  <span className={`h-2 ${inRange(c.harvest, i) ? "bg-harvest" : ""}`} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Calendar specific hărții din fotografii, nu un calendar universal FS25. Alte hărți sau moduri pot avea alte perioade. Cu creșterea sezonieră dezactivată, consultă starea culturii în joc. Ridichile oleaginoase sunt cultură de acoperire: se încorporează în sol, nu se vând ca recoltă.</p>
    </div>
  );
}
