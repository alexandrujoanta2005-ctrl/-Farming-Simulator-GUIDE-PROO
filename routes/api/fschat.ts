import { createFileRoute } from "@tanstack/react-router";
import { handleFsChat } from "@/lib/ai/fschat.server";

export const Route = createFileRoute("/api/fschat")({
  server: { handlers: { POST: ({ request }) => handleFsChat(request) } },
});
