import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import type { accountIdentity } from "@/lib/profile";

export function AccountAvatar({ identity, large = false }: { identity: ReturnType<typeof accountIdentity>; large?: boolean }) {
  return <Avatar className={`${large ? "h-16 w-16" : "h-9 w-9"} border-2 border-primary shadow-[var(--glow)]`}>
    <AvatarImage src={identity.photo || undefined} alt={identity.name} className="object-cover" referrerPolicy="no-referrer" />
    <AvatarFallback className="bg-secondary font-display font-bold text-primary">{identity.initials}</AvatarFallback>
  </Avatar>;
}