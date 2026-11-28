import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { threadsQuery } from "@/lib/chat";

export const Route = createFileRoute("/_authenticated/chat/")({
  head: () => ({
    meta: [
      { title: "FS CHAT – asistent AI Farming Simulator" },
      { name: "description", content: "Întreabă FS CHAT orice despre Farming Simulator: utilaje, culturi, animale, DLC-uri." },
      { property: "og:title", content: "FS CHAT – asistent AI Farming Simulator" },
      { property: "og:description", content: "Asistent AI specializat în Farming Simulator." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatList,
});

export async function createThread() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Trebuie să fii conectat.");
  const { data, error } = await supabase.from("chat_threads").insert({ user_id: u.user.id }).select("id").single();
  if (error) throw new Error("Conversația nu s-a putut crea: " + error.message);
  return data.id;
}

function ChatList() {
  const q = useQuery(threadsQuery());
  const nav = useNavigate();
  const qc = useQueryClient();
  const start = async () => {
    try {
      const id = await createThread();
      await qc.invalidateQueries({ queryKey: ["chat-threads"] });
      nav({ to: "/chat/$threadId", params: { threadId: id } });
    } catch (e) { toast.error((e as Error).message); }
  };
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="farm-card p-5">
        <h1 className="font-display text-3xl font-bold">🚜 FS CHAT</h1>
        <p className="mt-1 text-sm text-muted-foreground">Salut! 🚜 Sunt FS CHAT. Cu ce te ajut în Farming Simulator?</p>
        <Button className="btn-3d mt-4" onClick={start}>+ Conversație nouă</Button>
      </div>
      {q.isError && <p className="text-destructive">{(q.error as Error).message}</p>}
      <div className="space-y-2">
        {(q.data ?? []).map((t) => (
          <Link key={t.id} to="/chat/$threadId" params={{ threadId: t.id }} className="farm-card block p-3 hover:border-primary">
            <div className="font-semibold">{t.title}</div>
            <div className="text-xs text-muted-foreground">{new Date(t.updated_at).toLocaleString("ro-RO")}</div>
          </Link>
        ))}
        {q.data?.length === 0 && <p className="text-sm text-muted-foreground">Nicio conversație încă.</p>}
      </div>
    </div>
  );
}
