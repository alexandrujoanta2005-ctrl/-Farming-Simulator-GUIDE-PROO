import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const accountQuery = () => queryOptions({
  queryKey: ["account"],
  queryFn: async () => {
    const { data, error } = await supabase.auth.getUser();
    fail(error);
    return data.user;
  },
});

// Reads run in the browser as the signed-in user; RLS allows authenticated SELECT.
function fail(e: { message: string } | null) {
  if (e) throw new Error("Eroare la încărcarea datelor: " + e.message);
}

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      fail(error);
      return data ?? [];
    },
  });

export const guidesQuery = (p: { categoryId?: string | undefined; q?: string | undefined; limit?: number | undefined } = {}) =>
  queryOptions({
    queryKey: ["guides", p],
    queryFn: async () => {
      let q = supabase.from("guides").select("*").order("updated_at", { ascending: false });
      if (p.categoryId) q = q.eq("category_id", p.categoryId);
      const s = p.q?.trim().replace(/[%,()]/g, " ");
      if (s) q = q.or(`title.ilike.%${s}%,summary.ilike.%${s}%,brand.ilike.%${s}%,content.ilike.%${s}%`);
      const { data, error } = await q.limit(p.limit ?? 200);
      fail(error);
      return data ?? [];
    },
  });

export const guideQuery = (id: string) =>
  queryOptions({
    queryKey: ["guide", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("guides").select("*").eq("id", id).maybeSingle();
      fail(error);
      return data ?? null;
    },
  });

export const messagesQuery = () =>
  queryOptions({
    queryKey: ["messages"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(100);
      fail(error);
      return data ?? [];
    },
  });

export const notificationsQuery = () =>
  queryOptions({
    queryKey: ["notifications"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50);
      fail(error);
      return data ?? [];
    },
  });

// UI hint only; every write is re-checked on the server and by RLS.
export const isAdminQuery = () =>
  queryOptions({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return false;
      const { data, error } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
      fail(error);
      return !!data;
    },
  });

export const settingsQuery = () =>
  queryOptions({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("key,value");
      fail(error);
      return Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as Record<string, string>;
    },
  });

export const isSecondaryAdminQuery = () => queryOptions({
  queryKey: ["is-secondary-admin"], queryFn: async () => {
    const { data: u, error: authError } = await supabase.auth.getUser(); fail(authError);
    if (!u.user) return false;
    const { data, error } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "secondary_admin" }); fail(error);
    return !!data;
  },
});
