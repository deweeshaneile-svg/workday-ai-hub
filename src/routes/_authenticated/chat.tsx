import { createFileRoute } from "@tanstack/react-router";
import { Bot, Loader2, MessageSquare, RotateCcw, Send, Square } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import ReactMarkdown from "react-markdown";

import { CopyButton } from "@/components/copy-button";
import { ErrorNotice, PageHeader } from "@/components/tool-parts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { ChatMessage } from "@/lib/ai/schemas";
import { pageHead } from "@/lib/app-info";
import { cn } from "@/lib/utils";

const DESCRIPTION = "Ask workplace questions and get clear, practical answers.";

export const Route = createFileRoute("/_authenticated/chat")({
  head: () => pageHead("AI Chatbot", DESCRIPTION),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How do I give constructive feedback to a colleague?",
  "Help me prepare an agenda for a 30-minute project kickoff.",
  "What's a polite way to say no to extra work?",
  "Tips for running more effective remote meetings.",
];

/** Sends the conversation and calls onDelta for each piece of the streamed reply. */
async function streamReply(messages: ChatMessage[], signal: AbortSignal, onDelta: (text: string) => void) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!res.ok || !res.body) {
    const body: unknown = await res.json().catch(() => null);
    const message = body && typeof body === "object" && "error" in body && typeof body.error === "string" ? body.error : null;
    throw new Error(message ?? "The assistant is unavailable right now. Please try again.");
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const raw of lines) {
      if (!raw.trim()) continue;
      const event = JSON.parse(raw) as { t: string; v?: string };
      if (event.t === "d" && event.v) onDelta(event.v);
      else if (event.t === "e") throw new Error(event.v ?? "The assistant could not reply.");
    }
  }
}

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState("");
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, streaming, pending]);

  async function send(history: ChatMessage[]) {
    setMessages(history);
    setError(null);
    setPending(true);
    setStreaming("");
    const controller = new AbortController();
    abortRef.current = controller;
    let reply = "";
    try {
      await streamReply(history, controller.signal, (delta) => {
        reply += delta;
        setStreaming(reply);
      });
    } catch (e) {
      // The user pressed Stop: keep what arrived so far.
      if (!controller.signal.aborted) {
        setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "We couldn't reach the assistant. Check your connection and try again.");
      }
    } finally {
      if (reply) setMessages([...history, { role: "assistant", content: reply }]);
      setStreaming("");
      setPending(false);
    }
  }

  function ask(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    if (content.length > 8000) return setError("That message is too long. Please shorten it to under 8,000 characters.");
    setInput("");
    void send([...messages, { role: "user", content }].slice(-40) as ChatMessage[]);
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask(input);
    }
  };
  const canRetry = !pending && messages.at(-1)?.role === "user";
  const shown: ChatMessage[] = streaming ? [...messages, { role: "assistant", content: streaming }] : messages;

  return (
    <>
      <PageHeader icon={MessageSquare} title="AI Chatbot" description={DESCRIPTION} />
      <Card className="flex h-[calc(100dvh-19rem)] min-h-[26rem] flex-col overflow-hidden shadow-card">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite">
          {shown.length === 0 ? (
            <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center gap-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand"><Bot className="size-6" /></div>
              <p className="text-sm text-muted-foreground">Ask anything about your work. Here are a few ideas:</p>
              <div className="grid w-full gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="rounded-lg border bg-card px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            shown.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%]", m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                  {m.role === "user" ? (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  ) : (
                    <>
                      <div className="chat-md"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                      {!(pending && i === shown.length - 1) ? <div className="mt-3"><CopyButton text={m.content} /></div> : null}
                    </>
                  )}
                </div>
              </div>
            ))
          )}
          {pending && !streaming ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
              <Loader2 className="size-4 animate-spin text-brand" /> Thinking…
            </p>
          ) : null}
          {error ? <ErrorNotice message={error} {...(canRetry ? { onRetry: () => void send(messages) } : {})} /> : null}
          <div ref={endRef} />
        </div>

        <form onSubmit={onSubmit} className="border-t bg-card p-3 sm:p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <Textarea
              aria-label="Your message"
              rows={2}
              placeholder="Type your question…"
              className="min-h-0 resize-none"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
            />
            {pending ? (
              <Button type="button" variant="outline" onClick={() => abortRef.current?.abort()}>
                <Square className="size-4" /> Stop
              </Button>
            ) : (
              <Button type="submit" disabled={!input.trim()}>
                <Send className="size-4" /> Send
              </Button>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">Enter to send · Shift+Enter for a new line</p>
            {messages.length > 0 && !pending ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => { setMessages([]); setError(null); }}>
                <RotateCcw className="size-4" /> New chat
              </Button>
            ) : null}
          </div>
        </form>
      </Card>
    </>
  );
}
