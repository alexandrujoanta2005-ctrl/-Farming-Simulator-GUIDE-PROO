import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { LogOut, Bell, Home, Tractor, Search, MessageSquare, Gamepad2, Settings, Wifi, WifiOff, Download } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import backdrop from "@/assets/farm-backdrop.jpg";
import { accountQuery, isAdminQuery, messagesQuery, notificationsQuery } from "@/lib/queries";
import { directMessagesQuery } from "@/lib/community-queries";
import { supabase } from "@/integrations/supabase/client";
import { usePresenceTracking } from "@/lib/presence";
import { useQueryClient } from "@tanstack/react-query";
import { countUnseen, useSeen } from "@/lib/seen";
import { AccountMenu } from "@/components/AccountMenu";
import { notificationDestination } from "@/lib/notification-link";
import { toast } from "sonner";

const NAV = [
  { to: "/", label: "Acasă" },
  { to: "/toate", label: "Toate Farming-urile" },
  { to: "/fs25", label: "FS25" },
  { to: "/utilaje", label: "Utilaje" },
  { to: "/culturi", label: "Culturi" },
  { to: "/animale", label: "Animale" },
  { to: "/harta", label: "Hartă" },
  { to: "/mesaje", label: "Mesaje" },
  { to: "/cum-se-joaca", label: "Cum se joacă" },
  { to: "/chat", label: "🚜 FS CHAT" },
  { to: "/feedback", label: "Feedback" },
] as const;

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
      {n > 9 ? "9+" : n}
    </span>
  );
}

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return online;
}

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };
function useInstall() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", h);
    const done = () => setEvt(null);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", h); window.removeEventListener("appinstalled", done); };
  }, []);
  return evt ? async () => { await evt.prompt(); await evt.userChoice; setEvt(null); } : null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const router = useRouter();
  const online = useOnline();
  const install = useInstall();
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const [showSplash, setShowSplash] = useState(true);
  const [splashImage, setSplashImage] = useState("");
  useEffect(() => {
    try { setSplashImage(localStorage.getItem("fs-guide-splash-image") ?? ""); } catch { /* storage may be unavailable */ }
    const timer = window.setTimeout(() => setShowSplash(false), 1700);
    return () => window.clearTimeout(timer);
  }, []);
  const qc = useQueryClient();
  const isAdmin = useQuery(isAdminQuery()).data === true;
  usePresenceTracking();
  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { redirect: undefined }, replace: true });
  };
  const notifs = useQuery(notificationsQuery());
  const msgs = useQuery(messagesQuery());
  const direct = useQuery(directMessagesQuery());
  const account = useQuery(accountQuery());
  const nSeen = useSeen("notifications");
  const mSeen = useSeen("messages");
  const nUnseen = countUnseen((notifs.data ?? []).map((n) => n.id), nSeen.seen);
  const mUnseen = countUnseen((msgs.data ?? []).map((m) => m.id), mSeen.seen) + (direct.data ?? []).filter(m => m.recipient_id === account.data?.id && !m.read_at).length;

  useEffect(() => {
    if (bellOpen && notifs.data) nSeen.markSeen(notifs.data.map((n) => n.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bellOpen, notifs.data]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/cautare", search: { q: q.trim() } });
  };

  return (
    <div className="relative min-h-screen pb-20 md:pb-0">
      {showSplash && <div onClick={() => setShowSplash(false)} role="button" tabIndex={0} aria-label="Închide ecranul de încărcare" className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-between overflow-hidden bg-[#061008] px-8 py-16 text-center" style={splashImage ? { backgroundImage: `linear-gradient(180deg,#06100899,#061008dd),url(${splashImage})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
        <div className="pt-10"><div className="text-6xl">🌾</div><h1 className="mt-8 text-5xl font-black italic leading-none">Farming<br/>Simulator</h1><p className="mt-5 inline-block rounded-xl border-2 border-primary px-6 py-2 text-3xl font-black italic text-primary">GUIDE PRO</p></div>
        <div className="pb-6"><div className="mx-auto mb-4 h-3 w-64 overflow-hidden rounded-full border border-primary/60 bg-card"><div className="h-full w-2/3 animate-pulse rounded-full bg-primary"/></div><p className="text-xl font-bold">Se încarcă…</p><p className="mt-8 text-sm">Creator <b className="text-primary">Alexandru Joantă</b></p><p className="mt-3 text-xs text-muted-foreground">Atinge pentru a continua</p></div>
      </div>}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <img src={backdrop} alt="" className="h-full w-full scale-110 object-cover opacity-25 blur-md" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
      </div>
      <header className="sticky top-0 z-40 glass border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="btn-3d flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xl">🚜</span>
            <span className="hidden font-display text-lg font-bold leading-none sm:block">
              Farming Simulator <span className="neon-text">GUIDE PRO</span>
            </span>
          </Link>
          <form onSubmit={submit} className="relative ml-auto min-w-0 flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Caută ghiduri, tractoare…"
              aria-label="Căutare globală"
              className="w-full rounded-full border border-input bg-card py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
            />
          </form>
          <span title={online ? "Online" : "Offline"} className={online ? "text-success" : "text-destructive"}>
            {online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          </span>
          {install && (
            <Button size="sm" variant="outline" onClick={install} className="hidden sm:inline-flex">
              <Download className="h-4 w-4" /> Instalează
            </Button>
          )}
          <Button variant="ghost" size="icon" aria-label="Notificări" onClick={() => setBellOpen(true)} className="relative shrink-0 rounded-full">
            <Bell className="h-5 w-5" />
            <Badge n={nUnseen} />
          </Button>
          <AccountMenu isAdmin={isAdmin} onSignOut={signOut} />
          <button aria-label="Deconectare" title="Deconectare" onClick={signOut} className="hidden rounded-full p-2 hover:bg-accent md:block">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 overflow-x-auto px-4 pb-2 md:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="relative whitespace-nowrap rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-all hover:-translate-y-0.5 hover:bg-accent/60 hover:text-foreground data-[status=active]:shadow-[var(--glow)] data-[status=active]:bg-primary data-[status=active]:text-primary-foreground">
              {n.label}
              {n.to === "/mesaje" && <Badge n={mUnseen} />}
            </Link>
          ))}
        </nav>
        {!online && <div className="bg-destructive py-1 text-center text-xs text-destructive-foreground">Ești offline — unele date pot fi indisponibile.</div>}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 page-enter">{children}</main>

      <Link to="/chat" aria-label="FS CHAT" className="btn-3d fixed bottom-20 right-4 z-40 rounded-full bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-[var(--glow)] md:bottom-6">🚜 FS CHAT</Link>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 glass border-x-0 border-b-0 md:hidden">
        {[
          { to: "/" as const, label: "Acasă", Icon: Home },
          { to: "/fs25" as const, label: "FS25", Icon: Tractor },
          { to: "/cautare" as const, label: "Caută", Icon: Search },
          { to: "/mesaje" as const, label: "Mesaje", Icon: MessageSquare },
          { to: "/cum-se-joaca" as const, label: "Cum se joacă", Icon: Gamepad2 },
        ].map(({ to, label, Icon }) => (
          <Link key={to} to={to} {...(to === "/cautare" ? { search: { q: "" } } : {})} activeOptions={{ exact: to === "/" }}
            className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground data-[status=active]:text-primary">
            <span className="relative"><Icon className="h-5 w-5" />{to === "/mesaje" && <Badge n={mUnseen} />}</span>
            {label}
          </Link>
        ))}
        <button onClick={() => setMenuOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground">
          <Settings className="h-5 w-5" /> Setări
        </button>
      </nav>

      <Sheet open={bellOpen} onOpenChange={setBellOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>🔔 Notificări</SheetTitle></SheetHeader>
          <div className="mt-4 space-y-3 px-4 pb-6">
            {notifs.isError && <p className="text-sm text-destructive">Nu s-au putut încărca notificările.</p>}
            {notifs.data?.length === 0 && <p className="text-sm text-muted-foreground">Nicio notificare momentan.</p>}
            {notifs.data?.map((n) => (
              <div key={n.id} className="farm-card p-3">
                <p className="font-semibold">{n.title}</p>
                {n.body && <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>}
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  {new Date(n.created_at).toLocaleString("ro-RO")}
                  {n.link && (
                    <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => {
                      if (!n.link) return;
                      const destination = notificationDestination(n.link, window.location.origin);
                      if (!destination) { toast.error("Adresa din notificare nu este validă."); return; }
                      setBellOpen(false);
                      if (destination.external) window.open(destination.href, "_blank", "noopener,noreferrer");
                      else void router.navigate({ href: destination.href });
                    }}>
                      Deschide →
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="bottom">
          <SheetHeader><SheetTitle>Setări</SheetTitle></SheetHeader>
          <div className="grid grid-cols-2 gap-2 p-4">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setMenuOpen(false)} className="farm-card px-3 py-3 text-sm">{n.label}</Link>
            ))}
            <button onClick={signOut} className="farm-card px-3 py-3 text-left text-sm">🚪 Deconectare</button>
            {install && <button onClick={install} className="farm-card px-3 py-3 text-left text-sm">📲 Instalează aplicația</button>}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
