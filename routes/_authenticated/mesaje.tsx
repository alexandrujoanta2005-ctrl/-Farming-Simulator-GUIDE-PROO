import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { accountQuery, isAdminQuery, messagesQuery } from "@/lib/queries";
import { directMessagesQuery } from "@/lib/community-queries";
import { PrivateConversation } from "@/components/PrivateConversation";
import { Link } from "@tanstack/react-router";
import { useSeen } from "@/lib/seen";
import { EmptyState } from "@/components/GuideCard";

export const Route = createFileRoute("/_authenticated/mesaje")({
  head: () => ({
    meta: [
      { title: "Mesaje – FS GUIDE PRO" },
      { name: "description", content: "Mesaje și anunțuri de la echipa FS GUIDE PRO." },
      { property: "og:title", content: "Mesaje – FS GUIDE PRO" },
      { property: "og:description", content: "Anunțuri de la echipa FS GUIDE PRO." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(messagesQuery()),
  component: MessagesPage,
});

function MessagesPage() {
  const { data } = useSuspenseQuery(messagesQuery());
  const account = useQuery(accountQuery());
  const admin = useQuery(isAdminQuery()).data === true;
  const direct = useQuery(directMessagesQuery());
  const peers = Array.from(new Set((direct.data ?? []).map(m => m.sender_id === account.data?.id ? m.recipient_id : m.sender_id)));
  const { seen, markSeen } = useSeen("messages");
  const seenSet = new Set(seen);
  useEffect(() => {
    const t = setTimeout(() => markSeen(data.map((m) => m.id)), 1500);
    return () => clearTimeout(t);
  }, [data, markSeen]);
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-5 text-3xl font-bold">💬 Mesaje</h1>
      <section className="mb-8 space-y-4">
        <h2 className="text-2xl font-bold">{admin ? "Mesaje private" : "Mesaje de la Admin"}</h2>
        {direct.isError && <p className="text-destructive">Nu s-au putut încărca mesajele private.</p>}
        {!peers.length && <p className="text-sm text-muted-foreground">Niciun mesaj privat încă.</p>}
        {peers.map(id => <PrivateConversation key={id} peerId={id} label={admin ? "Utilizator" : "Administratorul Alexandru"} />)}
        {admin ? <Link to="/admin" className="text-primary underline">Gestionare utilizatori</Link> : <Link to="/feedback" className="text-primary underline">Trimite feedback sau o sugestie</Link>}
      </section>
      <h2 className="mb-4 text-2xl font-bold">Anunțuri</h2>
      {data.length === 0 ? <EmptyState>Niciun mesaj momentan.</EmptyState> : (
        <div className="space-y-3">
          {data.map((m) => (
            <div key={m.id} className="farm-card p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold">{m.title}</h2>
                {!seenSet.has(m.id) && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">NOU</span>}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm">{m.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("ro-RO")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
