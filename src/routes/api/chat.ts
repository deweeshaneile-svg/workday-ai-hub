import { createFileRoute } from "@tanstack/react-router";

import { chatRequestSchema } from "@/lib/ai/schemas";

// Streams the chatbot's reply. Signed-in users only.
export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { lovable } = await import("@/integrations/lovable.server");
        const session = await lovable.auth.getClientSession({ request });
        if (!session) {
          return Response.json({ error: "Please sign in to use the assistant." }, { status: 401 });
        }
        const parsed = chatRequestSchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) {
          return Response.json(
            { error: "That message could not be sent. Try a shorter message or start a new chat." },
            { status: 400 },
          );
        }
        const { streamChat } = await import("@/lib/ai/gateway.server");
        return streamChat(parsed.data.messages);
      },
    },
  },
});
