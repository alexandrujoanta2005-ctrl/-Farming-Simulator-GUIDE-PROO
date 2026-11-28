import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { threadMessagesQuery } from "@/lib/chat";

export const Route = createFileRoute("/_authenticated/chat/$threadId")({
  head: () => ({
    meta: [
      { title: "Conversație FS CHAT – FS GUIDE PRO" },
      { name: "description", content: "Conversație cu asistentul AI FS CHAT." },
      { property: "og:title", content: "Conversație FS CHAT" },
      { property: "og:description", content: "Asistent AI Farming Simulator." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ThreadPage,
});

function ThreadPage() {
  const { threadId } = Route.useParams();
  const q = useQuery(threadMessagesQuery(threadId));
  if (q.isLoading) return <p className="text-muted-foreground">Se încarcă…</p>;
  if (q.isError) return <p className="text-destructive">{(q.error as Error).message}</p>;
  return <ChatWindow key={threadId} threadId={threadId} initial={q.data ?? []} />;
}

type Item = { id: string; title: string; brand: string; horsepower: number | null; price: number | null; image_url: string | null; summary: string; category_slug: string | null; category_name: string | null };

function CatalogCards({ items }: { items: Item[] }) {
  if (!items.length) return null;
  return (
    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map((it) => (
        <div key={it.id} className="farm-card overflow-hidden text-xs">
          {it.image_url ? <img src={it.image_url} alt={it.title} loading="lazy" className="aspect-video w-full object-cover" /> : <div className="aspect-video bg-muted" />}
          <div className="space-y-1 p-2">
            <div className="font-semibold leading-tight">{it.title}</div>
            <div className="text-muted-foreground">
              {[it.brand, it.horsepower ? `${it.horsepower} CP` : null, it.price ? `${it.price.toLocaleString("ro-RO")} €` : null].filter(Boolean).join(" · ")}
            </div>
            <Link to="/ghid/$id" params={{ id: it.id }} className="block rounded bg-primary px-2 py-1 text-center font-bold text-primary-foreground">VEZI ÎN CATALOG</Link>
            {it.category_slug && (
              <Link to="/fs25/$categorie" params={{ categorie: it.category_slug }} className="block text-center text-primary underline">{it.category_name}</Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function MessageView({ m }: { m: UIMessage }) {
  const user = m.role === "user";
  return (
    <div className={user ? "flex justify-end" : ""}>
      <div className={user ? "max-w-[85%] rounded-2xl bg-primary px-4 py-2 text-primary-foreground" : "w-full"}>
        {!user && <div className="mb-1 text-xs font-bold text-primary">🚜 FS CHAT</div>}
        {m.parts.map((p, i) => {
          if (p.type === "text") return <div key={i} className="prose prose-sm prose-invert max-w-none"><ReactMarkdown>{p.text}</ReactMarkdown></div>;
          if (p.type === "tool-search_catalog") {
            if (p.state === "output-available") {
              const out = p.output as { items?: Item[] };
              return <CatalogCards key={i} items={out.items ?? []} />;
            }
            if (p.state === "output-error") return <p key={i} className="text-xs text-destructive">Căutarea în catalog a eșuat.</p>;
            return <p key={i} className="text-xs text-muted-foreground">🔎 Caut în catalog…</p>;
          }
          return null;
        })}
      </div>
    </div>
  );
}

function ChatWindow({ threadId, initial }: { threadId: string; initial: UIMessage[] }) {
  const [text, setText] = useState("");
  const ta = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const transport = useMemo(
    () => new DefaultChatTransport({
      api: "/api/fschat",
      body: { threadId },
      headers: async (): Promise<Record<string, string>> => {
        const { data } = await supabase.auth.getSession();
        return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
      },
    }),
    [threadId],
  );
  const { messages, sendMessage, status, stop, error } = useChat({
    id: threadId,
    messages: initial,
    transport,
    onError: (e) => toast.error(e.message || "FS CHAT nu a putut răspunde."),
  });
  const busy = status === "submitted" || status === "streaming";
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, status]);
  useEffect(() => { if (!busy) ta.current?.focus(); }, [busy]);

  const send = () => {
    const t = text.trim();
    if (!t || busy) return;
    sendMessage({ text: t });
    setText("");
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3">
      <div className="flex items-center justify-between">
        <Link to="/chat" className="text-sm text-primary">← Conversații</Link>
        <span className="font-display text-xl font-bold">🚜 FS CHAT</span>
      </div>
      <div className="farm-card min-h-[50vh] space-y-4 p-4">
        {messages.length === 0 && <p className="text-muted-foreground">Salut! 🚜 Sunt FS CHAT. Cu ce te ajut în Farming Simulator?</p>}
        {messages.map((m) => <MessageView key={m.id} m={m} />)}
        {status === "submitted" && <p className="animate-pulse text-sm text-muted-foreground">FS CHAT scrie…</p>}
        {error && <p className="text-sm text-destructive">{error.message}</p>}
        <div ref={end} />
      </div>
      <div className="farm-card sticky bottom-20 flex items-end gap-2 p-2">
        <textarea
          ref={ta}
          autoFocus
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder="Întreabă despre tractoare, culturi, DLC…"
          className="flex-1 resize-none bg-transparent px-2 py-1 text-base outline-none"
        />
        {busy ? <Button variant="outline" onClick={() => stop()}>Stop</Button> : <Button className="btn-3d" onClick={send} disabled={!text.trim()}>Trimite</Button>}
      </div>
    </div>
  );
}
