import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mail } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { EditableOutput } from "@/components/editable-output";
import { GenerateButton, OutputPanel, PageHeader, Panel, ToolLayout } from "@/components/tool-parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAiAction } from "@/hooks/use-ai-action";
import { generateEmail } from "@/lib/ai.functions";
import { emailInputSchema, LENGTHS, TONES, type EmailInput, type EmailOutput } from "@/lib/ai/schemas";
import { pageHead } from "@/lib/app-info";

const DESCRIPTION = "Draft professional emails in a formal, friendly or persuasive tone, then edit and copy them.";

export const Route = createFileRoute("/_authenticated/email")({
  head: () => pageHead("Smart Email Generator", DESCRIPTION),
  component: EmailPage,
});

const toggleItem =
  "flex-1 capitalize data-[state=on]:bg-primary data-[state=on]:text-primary-foreground";

function EmailPage() {
  const [form, setForm] = useState<EmailInput>({ recipient: "", purpose: "", tone: "formal", length: "medium", sender: "" });
  const [draft, setDraft] = useState<EmailOutput | null>(null);
  const ai = useAiAction(useServerFn(generateEmail), setDraft);
  const set = <K extends keyof EmailInput>(key: K, value: EmailInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = emailInputSchema.safeParse(form);
    if (!parsed.success) return ai.setError(parsed.error.issues[0]?.message ?? "Please check the form.");
    ai.submit(parsed.data);
  }

  return (
    <>
      <PageHeader icon={Mail} title="Smart Email Generator" description={DESCRIPTION} />
      <ToolLayout
        input={
          <Panel title="Email brief">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="recipient">Recipient</Label>
                  <Input id="recipient" placeholder="e.g. Priya, Head of Finance" value={form.recipient} onChange={(e) => set("recipient", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sender">Your name</Label>
                  <Input id="sender" placeholder="Used in the sign-off" value={form.sender} onChange={(e) => set("sender", e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="purpose">What should the email say?</Label>
                <Textarea
                  id="purpose"
                  rows={6}
                  placeholder="e.g. Ask to move Thursday's budget review to next week because the Q3 figures aren't final. Offer Tuesday or Wednesday afternoon."
                  value={form.purpose}
                  onChange={(e) => set("purpose", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label id="tone-label">Tone</Label>
                <ToggleGroup type="single" variant="outline" aria-labelledby="tone-label" className="w-full" value={form.tone} onValueChange={(v) => { const t = TONES.find((x) => x === v); if (t) set("tone", t); }}>
                  {TONES.map((t) => (
                    <ToggleGroupItem key={t} value={t} className={toggleItem}>{t}</ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
              <div className="space-y-2">
                <Label id="length-label">Length</Label>
                <ToggleGroup type="single" variant="outline" aria-labelledby="length-label" className="w-full" value={form.length} onValueChange={(v) => { const l = LENGTHS.find((x) => x === v); if (l) set("length", l); }}>
                  {LENGTHS.map((l) => (
                    <ToggleGroupItem key={l} value={l} className={toggleItem}>{l}</ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
              <GenerateButton pending={ai.pending} label="Generate email" pendingLabel="Writing…" />
            </form>
          </Panel>
        }
        output={
          <OutputPanel
            title="Your email"
            pending={ai.pending}
            pendingLabel="Writing your email…"
            error={ai.error}
            {...(ai.retry ? { onRetry: ai.retry } : {})}
            emptyHint="Your draft will appear here, ready to edit and copy."
            hasResult={draft !== null}
          >
            {draft ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-sm font-semibold">Subject</Label>
                  <Input id="subject" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
                </div>
                <EditableOutput label="Message" rows={14} value={draft.body} onChange={(body) => setDraft({ ...draft, body })} />
                <CopyButton text={`Subject: ${draft.subject}\n\n${draft.body}`} label="Copy subject and message" />
              </>
            ) : null}
          </OutputPanel>
        }
      />
    </>
  );
}
