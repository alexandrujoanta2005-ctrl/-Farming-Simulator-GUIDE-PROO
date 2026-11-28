import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  adminStats, deleteCategory, deleteMessage,
  deleteNotification, exportAll, importBackup, saveCategory, saveMessage, saveNotification,
} from "@/lib/admin.functions";
import { isAdminQuery, categoriesQuery, guidesQuery, messagesQuery, notificationsQuery } from "@/lib/queries";
import type { Guide } from "@/lib/types";
import { AddGuideButton, GuideEditDialog } from "@/components/admin/InlineEdit";
import { FeedbackAdmin, UsersAdmin } from "@/components/admin/CommunityAdmin";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Administrator – FS GUIDE PRO" },
      { name: "description", content: "Panou de administrare FS GUIDE PRO." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Administrator – FS GUIDE PRO" },
      { property: "og:description", content: "Panou de administrare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

const input = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary";
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Eroare necunoscută");

function AdminPage() {
  const s = useQuery(isAdminQuery());
  if (s.isLoading) return <p className="text-muted-foreground">Se verifică accesul…</p>;
  if (s.isError) return <p className="text-destructive">{errMsg(s.error)}</p>;
  if (!s.data)
    return (
      <div className="farm-card mx-auto mt-10 max-w-md p-6 text-center">
        <h1 className="text-2xl font-bold">⛔ Acces interzis</h1>
        <p className="mt-2 text-sm text-muted-foreground">Panoul de administrare este disponibil doar pentru administrator.</p>
      </div>
    );
  return <Dashboard />;
}

function Dashboard() {
  const stats = useServerFn(adminStats);
  const exp = useServerFn(exportAll);
  const imp = useServerFn(importBackup);
  const qc = useQueryClient();
  const [importBusy, setImportBusy] = useState(false);
  const st = useQuery({ queryKey: ["admin-stats"], queryFn: () => stats() });

  const download = async (fmt: "json" | "csv") => {
    try {
      const d = await exp();
      let blob: Blob;
      if (fmt === "json") blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
      else {
        const rows = (d.guides ?? []) as Record<string, unknown>[];
        const cols = rows[0] ? Object.keys(rows[0]) : ["id"];
        const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        blob = new Blob([[cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n")], { type: "text/csv" });
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `fs-guide-${fmt === "json" ? "export.json" : "ghiduri.csv"}`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">🛡️ Panou administrator</h1>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center rounded-md border border-input px-3 py-2 text-sm font-medium hover:bg-accent">Importă backup JSON<input type="file" accept="application/json,.json" className="hidden" disabled={importBusy} onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; if (!confirm("Importul va adăuga sau actualiza categoriile și ghidurile cu aceleași ID-uri. Continui?")) { e.target.value = ""; return; } setImportBusy(true); try { const backup = JSON.parse(await file.text()) as unknown; const result = await imp({ data: { backup } }); await Promise.all([qc.invalidateQueries({ queryKey: ["categories"] }), qc.invalidateQueries({ queryKey: ["guides"] }), qc.invalidateQueries({ queryKey: ["admin-stats"] })]); toast.success(`Import reușit: ${result.categories} categorii și ${result.guides} ghiduri.`); } catch (error) { toast.error(errMsg(error)); } finally { setImportBusy(false); e.target.value = ""; } }} /></label>
          <Button variant="outline" size="sm" onClick={() => download("json")}>Export JSON</Button>
          <Button variant="outline" size="sm" onClick={() => download("csv")}>Export CSV</Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Pentru arhiva ZIP de backup, extrage mai întâi fișierul <b>data.json</b>, apoi selectează-l aici. Importul restaură categoriile, ghidurile și setările; imaginile din arhivă trebuie păstrate/încărcate separat dacă URL-urile originale nu mai sunt accesibile.</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {(["guides", "categories", "messages", "notifications"] as const).map((k) => (
          <div key={k} className="farm-card p-4">
            <p className="text-xs text-muted-foreground">{{ guides: "Ghiduri", categories: "Categorii", messages: "Mesaje", notifications: "Notificări" }[k]}</p>
            <p className="font-display text-3xl font-bold neon-text">{st.data ? st.data[k] : "–"}</p>
          </div>
        ))}
      </div>
      <Tabs defaultValue="guides">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="guides">Conținut</TabsTrigger>
          <TabsTrigger value="categories">Categorii</TabsTrigger>
          <TabsTrigger value="messages">Mesaje</TabsTrigger>
          <TabsTrigger value="notifications">Notificări</TabsTrigger>
          <TabsTrigger value="users">Utilizatori</TabsTrigger>
          <TabsTrigger value="feedback">Feedback privat</TabsTrigger>
        </TabsList>
        <TabsContent value="guides"><GuidesAdmin /></TabsContent>
        <TabsContent value="categories"><CategoriesAdmin /></TabsContent>
        <TabsContent value="messages"><MessagesAdmin /></TabsContent>
        <TabsContent value="notifications"><NotificationsAdmin /></TabsContent>
        <TabsContent value="users"><UsersAdmin /></TabsContent>
        <TabsContent value="feedback"><FeedbackAdmin /></TabsContent>
      </Tabs>
    </div>
  );
}

function useRefresh() {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: ["guides"] }), qc.invalidateQueries({ queryKey: ["guide"] }),
    qc.invalidateQueries({ queryKey: ["categories"] }), qc.invalidateQueries({ queryKey: ["messages"] }),
    qc.invalidateQueries({ queryKey: ["notifications"] }), qc.invalidateQueries({ queryKey: ["admin-stats"] }),
  ]);
}

function GuidesAdmin() {
  const cats = useQuery(categoriesQuery());
  const guides = useQuery(guidesQuery({ limit: 500 }));
  const [editing, setEditing] = useState<Guide | null>(null);
  const catName = new Map((cats.data ?? []).map((c) => [c.id, `${c.emoji} ${c.name}`]));
  return (
    <div className="space-y-3">
      <AddGuideButton />
      {editing && <GuideEditDialog key={editing.id} g={editing} open onOpenChange={(o) => !o && setEditing(null)} />}
      {guides.isError && <p className="text-destructive">{errMsg(guides.error)}</p>}
      {guides.data?.length === 0 && <p className="text-muted-foreground">Niciun element încă.</p>}
      {guides.data?.map((g) => (
        <div key={g.id} className="farm-card flex items-center justify-between gap-3 p-3">
          <div className="flex min-w-0 items-center gap-3">
            {g.image_url && <img src={g.image_url} alt="" className="h-10 w-14 rounded object-cover" />}
            <div className="min-w-0">
              <p className="truncate font-semibold">{g.title}{!g.published && <span className="ml-2 text-xs text-destructive">Draft</span>}</p>
              <p className="text-xs text-muted-foreground">{catName.get(g.category_id)}</p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => setEditing(g)}>✏️ Editează / Șterge</Button>
        </div>
      ))}
    </div>
  );
}

function CategoriesAdmin() {
  const cats = useQuery(categoriesQuery());
  const save = useServerFn(saveCategory);
  const del = useServerFn(deleteCategory);
  const refresh = useRefresh();
  const [f, setF] = useState({ name: "", emoji: "🚜", description: "" });
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="farm-card space-y-3 p-5" onSubmit={async (e) => {
        e.preventDefault();
        try { await save({ data: f }); toast.success("Categorie adăugată"); setF({ name: "", emoji: "🚜", description: "" }); await refresh(); } catch (e) { toast.error(errMsg(e)); }
      }}>
        <h2 className="text-xl font-bold">Categorie nouă</h2>
        <div className="grid grid-cols-[4rem_1fr] gap-2">
          <input value={f.emoji} onChange={(e) => setF({ ...f, emoji: e.target.value })} className={input} aria-label="Emoji" />
          <input required placeholder="Nume" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} />
        </div>
        <input placeholder="Descriere" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className={input} />
        <Button type="submit">Adaugă</Button>
      </form>
      <div className="space-y-2">
        {cats.data?.map((c) => (
          <div key={c.id} className="farm-card flex items-center justify-between p-3">
            <span>{c.emoji} {c.name}</span>
            <Button size="sm" variant="destructive" onClick={async () => {
              if (!confirm(`Ștergi categoria „${c.name}” și toate ghidurile ei?`)) return;
              try { await del({ data: { id: c.id } }); toast.success("Categorie ștearsă"); await refresh(); } catch (e) { toast.error(errMsg(e)); }
            }}>Șterge</Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessagesAdmin() {
  const list = useQuery(messagesQuery());
  const save = useServerFn(saveMessage);
  const del = useServerFn(deleteMessage);
  const refresh = useRefresh();
  const [f, setF] = useState({ title: "", body: "" });
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="farm-card space-y-3 p-5" onSubmit={async (e) => {
        e.preventDefault();
        try { await save({ data: f }); toast.success("Mesaj publicat"); setF({ title: "", body: "" }); await refresh(); } catch (e) { toast.error(errMsg(e)); }
      }}>
        <h2 className="text-xl font-bold">Publică mesaj</h2>
        <input required placeholder="Titlu" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={input} />
        <textarea rows={5} placeholder="Mesaj" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} className={input} />
        <Button type="submit">Publică</Button>
      </form>
      <div className="space-y-2">
        {list.data?.length === 0 && <p className="text-muted-foreground">Niciun mesaj.</p>}
        {list.data?.map((m) => (
          <div key={m.id} className="farm-card flex items-center justify-between gap-2 p-3">
            <span className="truncate">{m.title}</span>
            <Button size="sm" variant="destructive" onClick={async () => {
              if (!confirm(`Ștergi mesajul „${m.title}”?`)) return;
              try { await del({ data: { id: m.id } }); toast.success("Mesaj șters"); await refresh(); } catch (e) { toast.error(errMsg(e)); }
            }}>Șterge</Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotificationsAdmin() {
  const list = useQuery(notificationsQuery());
  const save = useServerFn(saveNotification);
  const del = useServerFn(deleteNotification);
  const refresh = useRefresh();
  const [f, setF] = useState({ title: "", body: "", link: "" });
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="farm-card space-y-3 p-5" onSubmit={async (e) => {
        e.preventDefault();
        try { await save({ data: { ...f, link: f.link.trim() || null } }); toast.success("Notificare trimisă"); setF({ title: "", body: "", link: "" }); await refresh(); } catch (e) { toast.error(errMsg(e)); }
      }}>
        <h2 className="text-xl font-bold">Notificare nouă</h2>
        <input required placeholder="Titlu" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={input} />
        <input placeholder="Text" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} className={input} />
        <input placeholder="Link intern opțional (ex: /fs25/combine)" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} className={input} />
        <Button type="submit">Trimite</Button>
      </form>
      <div className="space-y-2">
        {list.data?.length === 0 && <p className="text-muted-foreground">Nicio notificare.</p>}
        {list.data?.map((n) => (
          <div key={n.id} className="farm-card flex items-center justify-between gap-2 p-3">
            <span className="truncate">{n.title}</span>
            <Button size="sm" variant="destructive" onClick={async () => {
              if (!confirm(`Ștergi notificarea „${n.title}”?`)) return;
              try { await del({ data: { id: n.id } }); toast.success("Notificare ștearsă"); await refresh(); } catch (e) { toast.error(errMsg(e)); }
            }}>Șterge</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
