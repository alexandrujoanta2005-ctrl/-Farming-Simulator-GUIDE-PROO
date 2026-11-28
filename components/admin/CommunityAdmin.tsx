import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PrivateConversation } from "@/components/PrivateConversation";
import { accountQuery } from "@/lib/queries";
import { listAccounts, listFeedback, manageAccount, markFeedbackRead } from "@/lib/community.functions";
import { canManageAccount } from "@/lib/community-rules";

const errorText = (e: unknown) => e instanceof Error ? e.message : "Operațiunea a eșuat.";
export function UsersAdmin() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [peer, setPeer] = useState<{ id: string; email: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fetchUsers = useServerFn(listAccounts);
  const manage = useServerFn(manageAccount);
  const account = useQuery(accountQuery());
  const users = useQuery({ queryKey: ["admin-users", page], queryFn: () => fetchUsers({ data: { page } }), refetchInterval: 30000 });
  const qc = useQueryClient();
  const act = async (userId: string, action: "promote" | "demote" | "suspend" | "reactivate" | "delete") => {
    if (!confirm(action === "delete" ? "Ștergi definitiv acest cont? Această acțiune nu poate fi anulată." : "Confirmi schimbarea accesului acestui utilizator?")) return;
    setBusy(true);
    try { await manage({ data: { userId, action } }); await qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success("Cont actualizat."); }
    catch (e) { toast.error(errorText(e)); } finally { setBusy(false); }
  };
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">Gestionare utilizatori</h2><span className="text-muted-foreground">Total conturi: {users.data?.total ?? "–"}</span></div>
    <input type="search" value={search} onChange={e => setSearch(e.target.value)} aria-label="Caută utilizator pe pagina curentă" placeholder="Caută pe pagina curentă…" className="w-full rounded-lg border border-input bg-background p-3 text-sm" />
    {users.isPending && <p>Se încarcă utilizatorii…</p>}
    {users.isError && <p className="text-destructive">{errorText(users.error)}</p>}
    {users.data?.users.filter(u => u.email.toLowerCase().includes(search.toLowerCase())).map(u => {
      const protectedAccount = !canManageAccount(account.data?.id ?? u.id, u.id, u.role === "admin");
      const active = !!u.last_seen && Date.now() - Date.parse(u.last_seen) < 180000;
      return <article key={u.id} className="farm-card space-y-3 p-4">
        <div className="flex flex-wrap justify-between gap-2"><p className="break-all font-semibold">{u.email}</p><span className={u.suspended ? "text-destructive" : active ? "text-success" : "text-muted-foreground"}>{u.suspended ? "Suspendat" : active ? "Activ recent" : "Offline"}</span></div>
        <p className="text-sm text-muted-foreground">{u.role === "admin" ? "Administrator principal" : u.role === "secondary_admin" ? "Administrator secundar" : u.guest ? "Vizitator" : "Utilizator"} · Ultima activitate: {u.last_seen ? new Date(u.last_seen).toLocaleString("ro-RO") : "–"}</p>
        {!protectedAccount && <div className="flex flex-wrap gap-2">
          {!u.guest && <><Button size="sm" variant="outline" onClick={() => setPeer(u)}>Mesaj privat</Button><Button size="sm" variant="outline" disabled={busy} onClick={() => act(u.id, u.role === "secondary_admin" ? "demote" : "promote")}>{u.role === "secondary_admin" ? "Retrage rolul secundar" : "Admin secundar"}</Button></>}
          <Button size="sm" variant="outline" disabled={busy} onClick={() => act(u.id, u.suspended ? "reactivate" : "suspend")}>{u.suspended ? "Reactivează" : "Suspendă"}</Button>
          <Button size="sm" variant="destructive" disabled={busy} onClick={() => act(u.id, "delete")}>Șterge cont</Button>
        </div>}
      </article>;
    })}
    <div className="flex items-center gap-3"><Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Înapoi</Button><span>Pagina {page}</span><Button variant="outline" disabled={!users.data || page * 50 >= users.data.total} onClick={() => setPage(p => p + 1)}>Înainte</Button></div>
    {peer && <Dialog open onOpenChange={o => { if (!o) setPeer(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Mesaj privat</DialogTitle></DialogHeader><PrivateConversation peerId={peer.id} label={peer.email} /></DialogContent></Dialog>}
  </section>;
}

export function FeedbackAdmin() {
  const fetchFeedback = useServerFn(listFeedback);
  const markRead = useServerFn(markFeedbackRead);
  const feedback = useQuery({ queryKey: ["admin-feedback"], queryFn: () => fetchFeedback(), refetchInterval: 15000 });
  const qc = useQueryClient();
  const [peer, setPeer] = useState<string | null>(null);
  return <section className="space-y-4">
    <h2 className="text-2xl font-bold">Feedback primit <span className="text-primary">({feedback.data?.filter(f => !f.read_at).length ?? 0} noi)</span></h2>
    {feedback.isError && <p className="text-destructive">{errorText(feedback.error)}</p>}
    {feedback.isPending && <p>Se încarcă feedbackul…</p>}
    {feedback.data?.length === 0 && <p className="text-muted-foreground">Niciun feedback încă.</p>}
    {feedback.data?.map(f => <article key={f.id} className="farm-card space-y-3 p-4">
      <div className="flex items-center justify-between gap-3"><h3 className="font-bold">{f.kind === "sugestie" ? "Sugestie" : f.kind === "problema" ? "Problemă" : "Feedback"}</h3>{!f.read_at && <span className="text-xs font-bold text-primary">NOU</span>}</div>
      <p className="whitespace-pre-wrap break-words">{f.body}</p><p className="text-xs text-muted-foreground">{new Date(f.created_at).toLocaleString("ro-RO")}</p>
      <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => setPeer(f.user_id)}>Răspunde privat</Button>{!f.read_at && <Button size="sm" variant="outline" onClick={async () => { try { await markRead({ data: { id: f.id } }); await qc.invalidateQueries({ queryKey: ["admin-feedback"] }); } catch (e) { toast.error(errorText(e)); } }}>Marchează citit</Button>}</div>
    </article>)}
    {peer && <Dialog open onOpenChange={o => { if (!o) setPeer(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Răspuns privat la feedback</DialogTitle></DialogHeader><PrivateConversation peerId={peer} label="Utilizator" /></DialogContent></Dialog>}
  </section>;
}