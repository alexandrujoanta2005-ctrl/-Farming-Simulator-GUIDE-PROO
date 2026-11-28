import type { Database } from "@/integrations/supabase/types";

type T = Database["public"]["Tables"];
export type Category = T["categories"]["Row"];
export type Guide = T["guides"]["Row"];
export type Message = T["messages"]["Row"];
export type Notification = T["notifications"]["Row"];
