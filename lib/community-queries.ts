import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export const directMessagesQuery = () => queryOptions({ queryKey: ["direct-messages"], refetchInterval: 15000, queryFn: async () => {
  const { data, error } = await supabase.from("direct_messages").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error("Mesajele private nu s-au putut încărca: " + error.message);
  return data ?? [];
} });