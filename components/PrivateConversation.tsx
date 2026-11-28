import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { accountQuery } from "@/lib/queries";
import { directMessagesQuery } from "@/lib/community-queries";
import { markPrivateMessagesRead, sendPrivateMessage } from "@/lib/community.functions";
import { privateMessageSchema } from "@/lib/community-rules";

export function PrivateConversation({ peerId, label }: { peerId: string; label: string }) {
  const account = useQuery(accountQuery());
  const messages = useQuery(directMessagesQuery());
  const send = useServerFn(sendPrivateMessage);
  const read = useServerFn(markPrivateMessagesRead);
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const visible = (messages.data ?? []).filter(m => (m.sender_id === peerId && m.recipient_id === account.data?.id) || (m.recipient_id === peerId && m.sender_id === account.data?.id)).reverse();
  const unread = visible.some(m => m.recipient_id === account.data?.id && !m.read_at);
  useEffect(() => {
    if (!unread) return;
    void read({ data: { senderId: peerId } }).then(() => qc.invalidateQueries({ queryKey: ["direct-messages"] })).catch(e => toast.error(e instanceof Error ? e.message : "Nu s-au putut marca mesajele."));
  }, [unread, peerId, read, qc]);
  return <section className="space-y-3">
    <h2 className="text-xl font-bold">{label}</h2>
    {messages.isError && <p className="text-destructive">Nu s-au putut încărca mesajele.</p>}
    <div className="max-h-96 space-y-3 overflow-y-auto" aria-live="polite">
      {!visible.length && <p className="text-sm text-muted-foreground">Nicio conversație încă.</p>}
      {visible.map(m => <article key={m.id} className={`border-l-2 px-3 py-2 ${m.sender_id === account.data?.id ? "border-primary bg-primary/10" : "border-border bg-muted/30"}`}>
        <p className="text-xs font-semibold text-muted-foreground">{m.sender_id === account.data?.id ? "Tu" : label}</p>
        <p className="whitespace-pre-wrap break-words text-sm">{m.body}</p>
        <p className="mt-1 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("ro-RO")}</p>
      </article>)}
    </div>
    {!account.data?.is_anonymous && <form className="space-y-2" onSubmit={async e => {
      e.preventDefault(); setBusy(true);
      try { await send({ data: privateMessageSchema.parse({ recipientId: peerId, body }) }); setBody(""); await qc.invalidateQueries({ queryKey: ["direct-messages"] }); }
      catch (error) { toast.error(error instanceof Error ? error.message : "Mesajul nu s-a trimis."); } finally { setBusy(false); }
    }}>
      <textarea required maxLength={4000} rows={3} value={body} onChange={e => setBody(e.target.value)} aria-label="Mesaj privat" placeholder="Scrie un mesaj…" className="w-full rounded-lg border border-input bg-background p-3 text-sm" />
      <Button disabled={busy || !body.trim()} type="submit"><Send className="h-4 w-4" />{busy ? "Se trimite…" : "Trimite mesaj"}</Button>
    </form>}
  </section>;
}