import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { UserRound, Settings, LogOut, Shield, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { accountQuery, settingsQuery } from "@/lib/queries";
import { accountIdentity, accountRole } from "@/lib/profile";
import { AccountAvatar } from "./AccountAvatar";
import { SettingsEditDialog } from "@/components/admin/InlineEdit";

export function AccountMenu({ isAdmin, onSignOut }: { isAdmin: boolean; onSignOut: () => Promise<void> }) {
  const account = useQuery(accountQuery());
  const settings = useQuery({ ...settingsQuery(), enabled: isAdmin });
  const identity = accountIdentity(account.data);
  const [edit, setEdit] = useState(false);
  return <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Meniu profil" title="Profil" className="h-10 w-10 shrink-0 rounded-full p-0">
          <AccountAvatar identity={identity} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={12} className="w-72 max-w-[calc(100vw-2rem)] border-primary/50 p-2">
        <div className="flex min-w-0 items-center gap-3 p-3">
          <AccountAvatar identity={identity} />
          <div className="min-w-0">
            <p className="break-words font-semibold">{identity.name}</p>
            {identity.email && <p className="break-all text-xs text-muted-foreground">{identity.email}</p>}
            <p className="mt-1 text-xs font-bold text-primary">{accountRole(isAdmin, identity.guest)}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link to="/profil"><UserRound />Profil</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/setari"><Settings />Setări</Link></DropdownMenuItem>
        {isAdmin && <>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild><Link to="/admin"><Shield />Admin Panel</Link></DropdownMenuItem>
          <DropdownMenuItem disabled={!settings.data} onSelect={() => setEdit(true)}><Pencil />Editare pagină</DropdownMenuItem>
        </>}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { void onSignOut(); }}><LogOut />Deconectare</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    {isAdmin && edit && settings.data && <SettingsEditDialog open onOpenChange={setEdit} title="Editare pagină principală" values={settings.data} keys={["hero_tagline", "hero_title1", "hero_title2", "hero_subtitle", "home_categories_title", "home_recent_title"]} />}
  </>;
}