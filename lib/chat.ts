import { queryOptions } from "@tanstack/react-query";
import type { UIMessage } from "ai";
import { supabase } from "@/integrations/supabase/client";

export const threadsQuery = () =>
  queryOptions({
    queryKey: ["chat-threads"],
    queryFn: async () => {
      const { data, error } = await supabase.from("chat_threads").select("id,title,updated_at").order("updated_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

export const threadMessagesQuery = (id: string) =>
  queryOptions({
    queryKey: ["chat-messages", id],
    staleTime: Infinity,
    queryFn: async () => {
      const { data, error } = await supabase.from("chat_messages").select("message").eq("thread_id", id).order("created_at");
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => r.message as unknown as UIMessage);
    },
  });
