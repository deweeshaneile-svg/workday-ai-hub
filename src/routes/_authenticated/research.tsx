import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { EditableOutput } from "@/components/editable-output";
import { GenerateButton, OutputPanel, PageHeader, Panel, ToolLayout } from "@/components/tool-parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAiAction } from "@/hooks/use-ai-action";
import { researchTopic } from "@/lib/ai.functions";
import { formatList, researchInputSchema, type ResearchInput, type ResearchOutput } from "@/lib/ai/schemas";
import { pageHead } from "@/lib/app-info";

const DESCRIPTION = "Summarise a topic or an article and get key insights and recommendations.";

export const Route = createFileRoute("/_authenticated/research")({
  head: () => pageHead("AI Research Assistant", DESCRIPTION),
  component: ResearchPage,
});

interface Sections { summary: string; insights: string; recommendations: string; caveats: string }

function ResearchPage() {
  const [form, setForm] = useState<ResearchInput>({ mode: "topic", content: "", focus: "" });
  const [out, setOut] = useState<Sections | null>(null);
  const ai = useAiAction(useServerFn(researchTopic), (o: ResearchOutput) =>
    setOut({
      summary: o.summary,
      insights: formatList(o.key_insights),
      recommendations: formatList(o.recommendations),
      caveats: formatList(o.caveats),
    }),
  );

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = researchInputSchema.safeParse(form);
    if (!parsed.success) return ai.setError(parsed.error.issues[0]?.message ?? "Please check your input.");
    ai.submit(parsed.data);
  }

  const all = out
    ? `Summary\n${out.summary}\n\nKey insights\n${out.insights}\n\nRecommendations\n${out.recommendations}\n\nThings to verify\n${out.caveats}`
    : "";
  const isArticle = form.mode === "article";

  return (
    <>
      <PageHeader icon={Search} title="AI Research Assistant" description={DESCRIPTION} />
      <ToolLayout
        input={
          <Panel title="What do you want to understand?">
            <form onSubmit={onSubmit} className="space-y-4">
              <Tabs value={form.mode} onValueChange={(v) => setForm((f) => ({ ...f, mode: v === "article" ? "article" : "topic" }))}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="topic">A topic</TabsTrigger>
                  <TabsTrigger value="article">An article</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="space-y-2">
                <Label htmlFor="content">{isArticle ? "Paste the article text" : "Topic"}</Label>
                <Textarea
                  id="content"
                  rows={isArticle ? 14 : 4}
                  placeholder={isArticle ? "Paste the full text of the article here…" : "e.g. Benefits and risks of a four-day working week"}
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="focus">Focus or question (optional)</Label>
                <Input id="focus" placeholder="e.g. What would this mean for a 50-person team?" value={form.focus} onChange={(e) => setForm((f) => ({ ...f, focus: e.target.value }))} />
              </div>
              <p className="text-xs text-muted-foreground">
                Topic research uses the AI's general knowledge, not live web search, so recent facts may be missing.
              </p>
              <GenerateButton pending={ai.pending} label="Research" pendingLabel="Researching…" />
            </form>
          </Panel>
        }
        output={
          <OutputPanel
            title="Research brief"
            pending={ai.pending}
            pendingLabel="Preparing your brief…"
            error={ai.error}
            {...(ai.retry ? { onRetry: ai.retry } : {})}
            emptyHint="A summary, key insights and recommendations will appear here."
            hasResult={out !== null}
          >
            {out ? (
              <>
                <EditableOutput label="Summary" rows={6} value={out.summary} onChange={(summary) => setOut({ ...out, summary })} />
                <EditableOutput label="Key insights" rows={6} value={out.insights} onChange={(insights) => setOut({ ...out, insights })} />
                <EditableOutput label="Recommendations" rows={5} value={out.recommendations} onChange={(recommendations) => setOut({ ...out, recommendations })} />
                <EditableOutput label="Things to verify" rows={4} value={out.caveats} onChange={(caveats) => setOut({ ...out, caveats })} />
                <CopyButton text={all} label="Copy everything" />
              </>
            ) : null}
          </OutputPanel>
        }
      />
    </>
  );
}
