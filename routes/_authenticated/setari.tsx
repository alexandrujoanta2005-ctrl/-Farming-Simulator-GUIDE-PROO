import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { LockKeyhole, UserRound, Palette, Bell, Tractor, Download, ImagePlus, MonitorDown, Smartphone, Copy, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { accountQuery } from "@/lib/queries";
import { accountIdentity } from "@/lib/profile";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/setari")({
  head: () => ({ meta: [
    { title: "Setări – Farming Simulator GUIDE PRO" },
    { name: "description", content: "Setările aplicației Farming Simulator GUIDE PRO." },
    { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery()),
  component: AccountSettings,
});

const input = "w-full rounded-md border border-input bg-card px-3 py-2 text-base outline-none focus:border-primary";
const card = "farm-card rounded-2xl p-5";

function AccountSettings() {
  const { data: user } = useSuspenseQuery(accountQuery());
  const identity = accountIdentity(user);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [splash, setSplash] = useState<string>(() => typeof window === "undefined" ? "" : localStorage.getItem("fs-guide-splash-image") ?? "");
  const fileRef = useRef<HTMLInputElement>(null);
  const appUrl = typeof window !== "undefined" ? window.location.origin : "https://alexandrujoanta2005-ctrl.github.io/-Farming-Simulator-GUIDE-PROO/";
  const copyUrl = async () => { try { await navigator.clipboard.writeText(appUrl); toast.success("Adresa aplicației a fost copiată."); } catch { toast.error("Nu s-a putut copia adresa."); } };
  const saveSplash = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Alege un fișier imagine."); return; }
    if (file.size > 2_500_000) { toast.error("Imaginea trebuie să aibă maximum 2,5 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => { const value = String(reader.result ?? ""); try { localStorage.setItem("fs-guide-splash-image", value); setSplash(value); toast.success("Imaginea a fost salvată pe acest dispozitiv."); } catch { toast.error("Imaginea este prea mare pentru stocarea locală."); } };
    reader.readAsDataURL(file);
  };

  return <section className="mx-auto max-w-3xl space-y-6">
    <div className="farm-card rounded-3xl border border-primary/25 bg-gradient-to-br from-card to-primary/10 p-6 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.28em] text-primary">Aplicația ta, după preferințele tale</p>
      <div className="mt-3 flex items-center gap-4"><span className="rounded-full border border-primary/40 bg-primary/10 p-4 text-primary"><LockKeyhole className="h-8 w-8" /></span><div><h1 className="text-4xl font-black">Setări</h1><p className="mt-2 text-muted-foreground">Cont, aspect, notificări, fermă, ajutor și instalare pe dispozitive.</p></div></div>
    </div>

    <div className="grid gap-3 sm:grid-cols-2">
      <Link to="/profil" className={card + " flex items-center gap-4 transition hover:border-primary/60"}><UserRound className="h-8 w-8 text-primary"/><span><b className="block text-lg">Contul meu</b><small className="text-muted-foreground">Profil, fotografie, securitate și deconectare</small></span></Link>
      <div className={card + " flex items-center gap-4"}><Palette className="h-8 w-8 text-primary"/><span><b className="block text-lg">Personalizare</b><small className="text-muted-foreground">Aspect și imaginea ecranului de încărcare</small></span></div>
      <div className={card + " flex items-center gap-4"}><Bell className="h-8 w-8 text-primary"/><span><b className="block text-lg">Notificări</b><small className="text-muted-foreground">Ghiduri, utilaje, mesaje și actualizări</small></span></div>
      <Link to="/toate" className={card + " flex items-center gap-4 transition hover:border-primary/60"}><Tractor className="h-8 w-8 text-primary"/><span><b className="block text-lg">Ferma mea</b><small className="text-muted-foreground">Farming-uri, utilaje, culturi, animale, hărți și ghiduri</small></span></Link>
    </div>

    <div className={card + " space-y-4"}>
      <div className="flex items-center gap-3"><ImagePlus className="h-6 w-6 text-primary"/><h2 className="text-xl font-bold">Imaginea ecranului de încărcare</h2></div>
      <p className="text-sm text-muted-foreground">Alege o fotografie proprie pentru personalizarea ecranului de pornire pe acest dispozitiv.</p>
      {splash && <img src={splash} alt="Previzualizare imagine personalizată" className="max-h-56 w-full rounded-xl object-cover"/>}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => saveSplash(e.target.files?.[0])}/>
      <div className="flex flex-wrap gap-2"><Button onClick={() => fileRef.current?.click()}><ImagePlus className="h-4 w-4"/>Alege fotografia</Button>{splash && <Button variant="outline" onClick={() => { localStorage.removeItem("fs-guide-splash-image"); setSplash(""); toast.success("Imaginea personalizată a fost eliminată."); }}>Resetează</Button>}</div>
      <p className="text-xs text-muted-foreground">Imaginea este salvată local în browser; nu se sincronizează automat între dispozitive.</p>
    </div>

    <div className={card + " space-y-5"}>
      <div className="flex items-center gap-3"><Download className="h-6 w-6 text-primary"/><h2 className="text-xl font-bold">Descarcă aplicația</h2></div>
      <p className="text-sm text-muted-foreground">Instalează GUIDE PRO pe ecranul principal sau pe desktop pentru acces rapid.</p>
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3"><Smartphone className="mt-1 h-6 w-6 shrink-0 text-primary"/><div className="min-w-0 flex-1"><b>iPhone / iPad – Safari</b><p className="text-sm text-muted-foreground">Deschide această pagină în Safari, apasă Partajare, apoi „Adaugă la ecranul principal”. Confirmă cu „Adaugă”.</p></div></div>
        <div className="flex items-start gap-3"><Smartphone className="mt-1 h-6 w-6 shrink-0 text-primary"/><div className="min-w-0 flex-1"><b>Android – Chrome</b><p className="text-sm text-muted-foreground">Deschide aplicația în Chrome, apasă meniul ⋮ și alege „Instalează aplicația” sau „Adaugă la ecranul principal”, dacă apare.</p></div></div>
        <div className="flex items-start gap-3"><MonitorDown className="mt-1 h-6 w-6 shrink-0 text-primary"/><div className="min-w-0 flex-1"><b>Windows / PC – Edge sau Chrome</b><p className="text-sm text-muted-foreground">Deschide site-ul și folosește pictograma de instalare din bara de adrese sau meniul browserului → „Instalează această pagină ca aplicație”.</p></div></div>
      </div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={copyUrl}><Copy className="h-4 w-4"/>Copiază adresa aplicației</Button><span className="inline-flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary"/>Instalare PWA prin browser</span></div>
      <p className="text-xs text-muted-foreground">Notă: această versiune este o aplicație web progresivă (PWA). Un fișier APK Android nativ sau un profil iOS semnat necesită compilare și distribuire separată; nu este generat de acest buton.</p>
    </div>

    {identity.guest ? <div className={card}><Button onClick={async () => { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); navigate({ to: "/auth", search: { redirect: "/setari" }, replace: true }); }}>Conectează-te la cont</Button></div> :
      <form className={card + " space-y-4"} onSubmit={async (e) => {
        e.preventDefault(); if (password !== confirmation) { toast.error("Parolele nu coincid."); return; }
        setBusy(true); try { const { error } = await supabase.auth.updateUser({ password }); if (error) throw error; setPassword(""); setConfirmation(""); toast.success("Parola a fost actualizată"); }
        catch (error) { toast.error(error instanceof Error ? error.message : "Parola nu s-a putut actualiza."); } finally { setBusy(false); }
      }}>
        <h2 className="text-xl font-bold">Securitate</h2>
        <label className="block space-y-1"><span>Parolă nouă</span><input aria-label="Parolă nouă" autoComplete="new-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input}/></label>
        <label className="block space-y-1"><span>Confirmă parola</span><input aria-label="Confirmă parola" autoComplete="new-password" type="password" required value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className={input}/></label>
        <Button type="submit" disabled={busy}><LockKeyhole className="h-4 w-4"/>{busy ? "Se actualizează…" : "Actualizează parola"}</Button>
      </form>}
  </section>;
}
