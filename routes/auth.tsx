import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import backdrop from "@/assets/farm-backdrop.jpg";

function safeRedirect(r: unknown) {
  if (typeof r !== "string") return "/";
  try {
    const u = new URL(r, "http://x");
    return u.pathname.startsWith("/") && !u.pathname.startsWith("//") && u.pathname !== "/auth" ? u.pathname + u.search : "/";
  } catch {
    return "/";
  }
}

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: typeof s["redirect"] === "string" ? s["redirect"] : undefined }),
  head: () => ({
    meta: [
      { title: "Autentificare – Farming Simulator GUIDE PRO" },
      { name: "description", content: "Intră în cont sau creează un cont nou pentru ghidurile FS25." },
      { property: "og:title", content: "Autentificare – FS GUIDE PRO" },
      { property: "og:description", content: "Intră în cont pentru ghidurile Farming Simulator 25." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const input = "w-full rounded-xl border border-input bg-background/60 px-4 py-3 outline-none transition focus:border-primary focus:shadow-[var(--glow)]";

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const target = safeRedirect(redirect);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: target, replace: true }); });
  }, [navigate, target]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setInfo("");
    if (mode === "register" && password !== password2) return setErr("Parolele nu coincid.");
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: target, replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        if (data.session) navigate({ to: target, replace: true });
        else { setInfo("Cont creat! Verifică emailul și apasă linkul de confirmare, apoi autentifică-te."); setMode("login"); }
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : "Eroare necunoscută";
      setErr(m.includes("Invalid login") ? "Email sau parolă greșită." : m.includes("not confirmed") ? "Emailul nu este confirmat încă. Verifică inboxul." : m);
    } finally { setBusy(false); }
  };

  const social = async (p: "google" | "apple") => {
    setErr(""); setBusy(true);
    const r = await lovable.auth.signInWithOAuth(p, { redirect_uri: window.location.origin });
    if (r.error) { setErr("Autentificarea a eșuat. Încearcă din nou."); setBusy(false); return; }
    if (r.redirected) return;
    navigate({ to: target, replace: true });
  };

  const guest = async () => {
    setErr(""); setBusy(true);
    const { error } = await supabase.auth.signInAnonymously();
    setBusy(false);
    if (error) return setErr("Nu s-a putut intra fără cont: " + error.message);
    navigate({ to: target, replace: true });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <img src={backdrop} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/40 via-background/70 to-background" />
      <div className="glass page-enter w-full max-w-md rounded-3xl p-8">
        <div className="mb-6 text-center">
          <span className="btn-3d mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-3xl">🚜</span>
          <h1 className="text-3xl font-bold leading-tight"><span className="title-3d">Farming Simulator</span> <span className="title-3d-neon">GUIDE PRO</span></h1>
        </div>
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-background/50 p-1">
          {(["login", "register"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); setErr(""); }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {m === "login" ? "Autentificare" : "Cont nou"}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input type="email" required autoComplete="email" placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          <input type="password" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="Parolă" aria-label="Parolă" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
          {mode === "register" && (
            <input type="password" required minLength={6} autoComplete="new-password" placeholder="Confirmă parola" aria-label="Confirmă parola" value={password2} onChange={(e) => setPassword2(e.target.value)} className={input} />
          )}
          {err && <p className="text-sm text-destructive">{err}</p>}
          {info && <p className="text-sm text-success">{info}</p>}
          <Button type="submit" disabled={busy} className="btn-3d h-12 w-full rounded-xl text-base font-bold">
            {busy ? "Se procesează…" : mode === "login" ? "Intră în cont" : "Creează cont"}
          </Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />sau<span className="h-px flex-1 bg-border" /></div>
        <div className="space-y-3">
          <button type="button" disabled={busy} onClick={() => social("google")}
            className="flex h-12 w-full items-center justify-center gap-[10px] rounded-xl border border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F] disabled:opacity-60">
            <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.480-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.950-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.290 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
            Continuă cu Google
          </button>
          <button type="button" disabled={busy} onClick={() => social("apple")}
            className="flex h-12 w-full items-center justify-center gap-[10px] rounded-xl bg-foreground px-3 text-sm font-medium text-background disabled:opacity-60">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16.37 12.78c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.97.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.65zM14.1 6.03c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.75-.96 2.79 1.02.08 2.05-.52 2.68-1.27z"/></svg>
            Continuă cu Apple
          </button>
          <button type="button" disabled={busy} onClick={guest}
            className="h-12 w-full rounded-xl border border-border text-sm font-semibold text-muted-foreground transition hover:border-primary hover:text-foreground disabled:opacity-60">
            Continuă fără cont
          </button>
        </div>
      </div>
    </div>
  );
}
