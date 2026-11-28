import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { accountActionSchema, canManageAccount, feedbackSchema, privateMessageSchema } from "./community-rules";

type Context = { supabase: import("@supabase/supabase-js").SupabaseClient<import("@/integrations/supabase/types").Database>; userId: string };
function check(error: { message: string } | null) { if (error) throw new Error("Operațiunea a eșuat: " + error.message); }
async function requireOwner(context: Context) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  check(error);
  if (!data) throw new Error("Acces interzis.");
}
async function requireMember(context: Context) {
  const { data, error } = await context.supabase.auth.getUser();
  check(error);
  if (!data.user || data.user.is_anonymous) throw new Error("Conectează-te cu un cont pentru a trimite mesaje.");
}

export const listAccounts = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((d: { page: number }) => z.object({ page: z.number().int().min(1).max(10000) }).parse(d))
  .handler(async ({ context, data }) => {
    await requireOwner(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.auth.admin.listUsers({ page: data.page, perPage: 50 });
    check(error);
    const ids = result.users.map(u => u.id);
    const [roles, profiles] = ids.length ? await Promise.all([
      supabaseAdmin.from("user_roles").select("user_id,role").in("user_id", ids),
      supabaseAdmin.from("profiles").select("id,last_seen").in("id", ids),
    ]) : [{ data: [], error: null }, { data: [], error: null }];
    check(roles.error); check(profiles.error);
    return { total: "total" in result ? result.total : result.users.length, users: result.users.map(u => ({
      id: u.id, email: u.email ?? "Vizitator", guest: !!u.is_anonymous, created_at: u.created_at,
      suspended: !!u.banned_until && Date.parse(u.banned_until) > Date.now(),
      role: roles.data?.some(r => r.user_id === u.id && r.role === "admin") ? "admin" : roles.data?.some(r => r.user_id === u.id && r.role === "secondary_admin") ? "secondary_admin" : "user",
      last_seen: profiles.data?.find(p => p.id === u.id)?.last_seen ?? u.last_sign_in_at ?? null,
    })) };
  });

export const manageAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: z.input<typeof accountActionSchema>) => accountActionSchema.parse(d))
  .handler(async ({ data, context }) => {
    await requireOwner(context);
    const { data: primary, error } = await context.supabase.rpc("has_role", { _user_id: data.userId, _role: "admin" });
    check(error);
    if (!canManageAccount(context.userId, data.userId, !!primary)) throw new Error("Contul administratorului principal este protejat.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const target = await supabaseAdmin.auth.admin.getUserById(data.userId); check(target.error);
    if (!target.data.user) throw new Error("Contul nu există.");
    if (data.action === "promote") {
      if (target.data.user.is_anonymous) throw new Error("Un vizitator nu poate deveni administrator secundar.");
      check((await supabaseAdmin.from("user_roles").upsert({ user_id: data.userId, role: "secondary_admin" }, { onConflict: "user_id,role" })).error);
    } else if (data.action === "demote") {
      check((await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId).eq("role", "secondary_admin")).error);
    } else if (data.action === "delete") {
      check((await supabaseAdmin.auth.admin.deleteUser(data.userId)).error);
    } else {
      check((await supabaseAdmin.auth.admin.updateUserById(data.userId, { ban_duration: data.action === "suspend" ? "876000h" : "none" })).error);
    }
    return { ok: true };
  });

export const sendFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: z.input<typeof feedbackSchema>) => feedbackSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireMember(context);
    check((await context.supabase.from("feedback_submissions").insert({ ...data, user_id: context.userId })).error);
    return { ok: true };
  });

export const listFeedback = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await requireOwner(context);
  const { data, error } = await context.supabase.from("feedback_submissions").select("*").order("created_at", { ascending: false }).limit(500);
  check(error); return data ?? [];
});
export const markFeedbackRead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await requireOwner(context);
    check((await context.supabase.from("feedback_submissions").update({ read_at: new Date().toISOString() }).eq("id", data.id)).error);
    return { ok: true };
  });

export const sendPrivateMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: z.input<typeof privateMessageSchema>) => privateMessageSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireMember(context);
    check((await context.supabase.from("direct_messages").insert({ sender_id: context.userId, recipient_id: data.recipientId, body: data.body })).error);
    return { ok: true };
  });
export const markPrivateMessagesRead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: { senderId: string }) => z.object({ senderId: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    check((await context.supabase.from("direct_messages").update({ read_at: new Date().toISOString() }).eq("recipient_id", context.userId).eq("sender_id", data.senderId).is("read_at", null)).error);
    return { ok: true };
  });