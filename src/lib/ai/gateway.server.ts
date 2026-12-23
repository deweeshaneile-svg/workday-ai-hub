// The only place that talks to the AI gateway.
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

import { CHAT_INSTRUCTIONS, type StructuredPrompt } from "./prompts.server";
import type { AiResult, ChatMessage } from "./schemas";

const MODEL = "openai/gpt-6.1-sol";

/** A message that is safe and useful to show to the person using the app. */
export function describeAiError(error: unknown): string {
  if (error instanceof GatewayError) {
    console.error("AI gateway error", error.toJSON());
    if (error.remote?.code === "content_filter") {
      return "This request was blocked by the AI safety filter. Please rephrase it and try again.";
    }
    switch (error.code) {
      case "payment_required":
        return "The AI usage allowance for this workspace has run out. Ask the workspace owner to add credits, then try again.";
      case "rate_limited":
        return "The assistant is handling too many requests right now. Please wait a moment and try again.";
      case "permission_denied":
        return "The AI service is not available for this workspace right now. Ask the workspace owner to check its AI settings.";
      case "request_rejected":
        return "The AI could not process this request. Try shortening or rephrasing your input.";
      default:
        return "The AI service did not respond properly. Please try again in a moment.";
    }
  }
  console.error("AI request failed", error);
  return "Something went wrong while generating a response. Please try again.";
}

/** Runs a structured prompt and returns the validated JSON it produced. */
export async function runStructured<Input, Output>(
  prompt: StructuredPrompt<Input>,
  input: Input,
  parse: (value: unknown) => Output,
): Promise<AiResult<Output>> {
  try {
    const stream = await streamResponse({
      model: MODEL,
      instructions: prompt.instructions,
      input: prompt.buildInput(input),
      text: { format: { type: "json_schema", name: prompt.name, schema: prompt.schema, strict: true } },
    });
    let text = "";
    let completed = false;
    for await (const event of stream) {
      if (!("type" in event)) continue;
      if (event.type === "response.output_text.delta") text += event.delta;
      else if (event.type === "response.completed") completed = true;
    }
    if (!completed || !text) {
      return { ok: false, error: "The AI response was cut short. Please try again." };
    }
    return { ok: true, data: parse(JSON.parse(text)) };
  } catch (error) {
    return { ok: false, error: describeAiError(error) };
  }
}

/** Streams a chat reply as newline-delimited JSON: {t:"d",v} text, {t:"e",v} error, {t:"done"}. */
export async function streamChat(messages: ChatMessage[]): Promise<Response> {
  const encoder = new TextEncoder();
  const line = (value: unknown) => encoder.encode(`${JSON.stringify(value)}\n`);

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const stream = await streamResponse({
          model: MODEL,
          instructions: CHAT_INSTRUCTIONS,
          input: messages.map((m) => ({ role: m.role, content: m.content })),
        });
        let completed = false;
        for await (const event of stream) {
          if (!("type" in event)) continue;
          if (event.type === "response.output_text.delta") controller.enqueue(line({ t: "d", v: event.delta }));
          else if (event.type === "response.completed") completed = true;
        }
        controller.enqueue(
          line(completed ? { t: "done" } : { t: "e", v: "The reply was cut short. Please try again." }),
        );
      } catch (error) {
        controller.enqueue(line({ t: "e", v: describeAiError(error) }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
