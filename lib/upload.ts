import { supabase } from "@/integrations/supabase/client";

// Admin-only uploads (storage RLS checks has_role). Bucket is private, so we store a long-lived signed URL.
export async function uploadFile(file: Blob, name: string, kind: "image" | "video" = "image"): Promise<string> {
  if (!file.type.startsWith(kind + "/")) throw new Error(kind === "video" ? "Alege un videoclip MP4." : "Alege o fotografie.");
  if (kind === "video" && file.size > 100 * 1024 * 1024) throw new Error("Videoclipul depășește 100 MB.");
  const path = `${kind}s/${crypto.randomUUID()}.${name.split(".").pop() || (kind === "video" ? "mp4" : "jpg")}`;
  const up = await supabase.storage.from("images").upload(path, file, { contentType: file.type });
  if (up.error) throw new Error("Încărcarea a eșuat: " + up.error.message);
  const s = await supabase.storage.from("images").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
  if (s.error || !s.data) throw new Error("Încărcarea a eșuat: " + (s.error?.message ?? ""));
  return s.data.signedUrl;
}

export const uploadImage = (file: File) => uploadFile(file, file.name, "image");

export async function removeImage(url: string) {
  const m = url.match(/\/object\/sign\/images\/([^?]+)/);
  if (m?.[1]) await supabase.storage.from("images").remove([decodeURIComponent(m[1])]);
}

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m?.[1] ?? null;
}
