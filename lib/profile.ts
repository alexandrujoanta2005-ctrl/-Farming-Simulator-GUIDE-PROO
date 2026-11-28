import type { User } from "@supabase/supabase-js";

const text = (value: unknown) => typeof value === "string" ? value.trim() : "";

// Identity metadata is presentation only. Roles always come from has_role.
export function accountIdentity(user: User | null | undefined) {
  const guest = user?.is_anonymous === true;
  const metadata = user?.user_metadata ?? {};
  const email = guest ? "" : user?.email ?? "";
  const name = guest ? "Vizitator" : text(metadata["full_name"]) || text(metadata["name"]) || email.split("@")[0] || "Utilizator";
  const photo = guest ? "" : text(metadata["avatar_url"]) || text(metadata["picture"]);
  const initials = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toLocaleUpperCase("ro-RO");
  return { name, email, photo, initials, guest };
}

export function accountRole(isAdmin: boolean, guest: boolean) {
  return isAdmin ? "ADMIN" : guest ? "Vizitator · doar citire" : "Utilizator";
}