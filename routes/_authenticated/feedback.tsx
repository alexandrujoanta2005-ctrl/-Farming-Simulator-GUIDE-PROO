import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { MessageSquarePlus, Send, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { accountQuery } from "@/lib/queries";
import { sendFeedback } from "@/lib/community.functions";
import { feedbackSchema } from "@/lib/community-rules";

export const Route = createFileRoute("/_authenticated/feedback")({
  head: () => ({ meta: [
    { title: "Feedback și sugestii – FS GUIDE PRO" }, { name: "description", content: "Trimite sugestii și probleme direct administratorului FS GUIDE PRO." },
    { property: "og:title", content: "Feedback și sugestii – FS GUIDE PRO" }, { property: "og:description", content: "Sugestiile tale pentru Farming Simulator GUIDE PRO." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery()), component: FeedbackPage,
});
function FeedbackPage() {
  const { data: account } = useSuspenseQuery(accountQuery());
  const send = useServerFn(sendFeedback);
  const [kind, setKind] = useState<"sugestie" | "problema" | "altele">("sugestie");
  const [body, setBody] = useState(""); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false); const [error, setError] = useState("");
  return <div className="mx-auto max-w-2xl space-y-6">
    <h1 className="flex items-center gap-3 text-3xl font-bold"><MessageSquarePlus className="text-primary" />Feedback și sugestii</h1>
    <p className="text-muted-foreground">Ce ai vrea să adăugăm? Mesajul tău este privat și ajunge doar la Alexandru.</p>
    {account?.is_anonymous ? <p className="text-muted-foreground">Pentru a trimite feedback, conectează-te cu un cont din meniul Profil.</p> : <form className="space-y-4" onSubmit={async e => {
      e.preventDefault(); setBusy(true); setError(""); setSent(false);
      try { await send({ data: feedbackSchema.parse({ kind, body }) }); setBody(""); setSent(true); }
      catch (e) { setError(e instanceof Error ? e.message : "Mesajul nu s-a trimis. Încearcă din nou."); } finally { setBusy(false); }
    }}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Tip feedback">{([ ["sugestie", "Sugestie"], ["problema", "Problemă"], ["altele", "Altele"] ] as const).map(([value, label]) => <Button key={value} type="button" variant={kind === value ? "default" : "outline"} aria-pressed={kind === value} onClick={() => setKind(value)}>{label}</Button>)}</div>
      <label className="block space-y-2"><span className="font-semibold">Mesaj</span><textarea required maxLength={4000} rows={7} value={body} onChange={e => setBody(e.target.value)} placeholder="Scrie sugestia sau problema ta…" className="w-full rounded-lg border border-input bg-background p-3 text-sm" /></label>
      <div className="flex items-center justify-between gap-3"><Button type="submit" disabled={busy || !body.trim()}><Send className="h-4 w-4" />{busy ? "Se trimite…" : "Trimite feedback"}</Button><span className="text-xs text-muted-foreground">{body.length}/4000</span></div>
      {error && <p role="alert" className="text-destructive">{error}</p>}{sent && <p role="status" className="flex items-center gap-2 text-success"><Check className="h-4 w-4" />Feedback trimis către Alexandru.</p>}
    </form>}
    <Link to="/mesaje" className="inline-block text-primary underline">Mesaje de la Admin</Link>
  </div>;
}