import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Joins the shared presence channel and records last activity on the profile row.
export function usePresenceTracking() {
  useEffect(() => {
    let ch: ReturnType<typeof supabase.channel> | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;
    (async () => {
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id;
      if (!uid || cancelled) return;
      const touch = () => supabase.from("profiles").upsert({ id: uid, last_seen: new Date().toISOString() }).then(() => {});
      touch();
      timer = setInterval(touch, 120000);
      ch = supabase.channel("online-users", { config: { presence: { key: uid } } });
      ch.subscribe((s) => { if (s === "SUBSCRIBED") ch?.track({ at: Date.now() }); });
    })();
    return () => { cancelled = true; if (timer) clearInterval(timer); if (ch) supabase.removeChannel(ch); };
  }, []);
}

export function useOnlineUserIds() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const ch = supabase.channel("online-users");
    ch.on("presence", { event: "sync" }, () => setIds(Object.keys(ch.presenceState()))).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);
  return ids;
}
