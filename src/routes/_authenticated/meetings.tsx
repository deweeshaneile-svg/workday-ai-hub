import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { FileText } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { EditableOutput } from "@/components/editable-output";
import { GenerateButton, OutputPanel, PageHeader, Panel, ToolLayout } from "@/components/tool-parts";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAiAction } from "@/hooks/use-ai-action";
import { summarizeMeeting } from "@/lib/ai.functions";
import { formatActionItems, formatDeadlines, formatDecisions, meetingInputSchema, type MeetingOutput } from "@/lib/ai/schemas";
import { pageHead } from "@/lib/app-info";

const DESCRIPTION = "Paste meeting notes to get a summary with decisions, action items and deadlines.";

export const Route = createFileRoute("/_authenticated/meetings")({
  head: () => pageHead("Meeting Notes Summarizer", DESCRIPTION),
  component: MeetingsPage,
});

interface Sections { summary: string; decisions: string; actions: string; deadlines: string }

function MeetingsPage() {
  const [notes, setNotes] = useState("");
  const [out, setOut] = useState<Sections | null>(null);
  const ai = useAiAction(useServerFn(summarizeMeeting), (o: MeetingOutput) =>
    setOut({ summary: o.summary, decisions: formatDecisions(o), actions: formatActionItems(o), deadlines: formatDeadlines(o) }),
  );

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = meetingInputSchema.safeParse({ notes });
    if (!parsed.success) return ai.setError(parsed.error.issues[0]?.message ?? "Please check your notes.");
    ai.submit(parsed.data);
  }

  const all = out
    ? `Summary\n${out.summary}\n\nDecisions\n${out.decisions}\n\nAction items\n${out.actions}\n\nDeadlines\n${out.deadlines}`
    : "";

  return (
    <>
      <PageHeader icon={FileText} title="Meeting Notes Summarizer" description={DESCRIPTION} />
      <ToolLayout
        input={
          <Panel title="Meeting notes">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notes">Paste your notes or transcript</Label>
                <Textarea
                  id="notes"
                  rows={16}
                  placeholder="e.g. Weekly product sync, 14 Jan. Attendees: Sam, Aisha, Tom. Agreed to delay the launch to 3 Feb. Aisha to update the roadmap by Friday…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">{notes.length.toLocaleString()} / 20,000 characters</p>
              </div>
              <GenerateButton pending={ai.pending} label="Summarise notes" pendingLabel="Summarising…" />
            </form>
          </Panel>
        }
        output={
          <OutputPanel
            title="Summary"
            pending={ai.pending}
            pendingLabel="Reading your notes…"
            error={ai.error}
            {...(ai.retry ? { onRetry: ai.retry } : {})}
            emptyHint="The summary, decisions, action items and deadlines will appear here."
            hasResult={out !== null}
          >
            {out ? (
              <>
                <EditableOutput label="Overview" rows={5} value={out.summary} onChange={(summary) => setOut({ ...out, summary })} />
                <EditableOutput label="Key decisions" rows={4} value={out.decisions} onChange={(decisions) => setOut({ ...out, decisions })} />
                <EditableOutput label="Action items" rows={5} value={out.actions} onChange={(actions) => setOut({ ...out, actions })} />
                <EditableOutput label="Deadlines" rows={4} value={out.deadlines} onChange={(deadlines) => setOut({ ...out, deadlines })} />
                <CopyButton text={all} label="Copy everything" />
              </>
            ) : null}
          </OutputPanel>
        }
      />
    </>
  );
}
