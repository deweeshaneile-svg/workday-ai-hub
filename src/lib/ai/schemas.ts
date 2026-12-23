// Client-safe shapes for what each AI feature takes in and gives back.
import { z } from "zod";

export type AiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export const TONES = ["formal", "friendly", "persuasive"] as const;
export type Tone = (typeof TONES)[number];
export const LENGTHS = ["short", "medium", "detailed"] as const;

export const emailInputSchema = z.object({
  recipient: z.string().trim().max(200),
  purpose: z.string().trim().min(10, "Describe what the email should say (at least 10 characters).").max(4000),
  tone: z.enum(TONES),
  length: z.enum(LENGTHS),
  sender: z.string().trim().max(120),
});
export type EmailInput = z.infer<typeof emailInputSchema>;
export const emailOutputSchema = z.object({ subject: z.string(), body: z.string() });
export type EmailOutput = z.infer<typeof emailOutputSchema>;

export const meetingInputSchema = z.object({
  notes: z.string().trim().min(30, "Paste at least a few sentences of meeting notes.").max(20000),
});
export const meetingOutputSchema = z.object({
  summary: z.string(),
  decisions: z.array(z.string()),
  action_items: z.array(z.object({ task: z.string(), owner: z.string(), deadline: z.string() })),
  deadlines: z.array(z.object({ item: z.string(), date: z.string() })),
});
export type MeetingOutput = z.infer<typeof meetingOutputSchema>;

export const RESEARCH_MODES = ["topic", "article"] as const;
export const researchInputSchema = z.object({
  mode: z.enum(RESEARCH_MODES),
  content: z.string().trim().min(3, "Enter a topic or paste an article.").max(30000),
  focus: z.string().trim().max(500),
});
export type ResearchInput = z.infer<typeof researchInputSchema>;
export const researchOutputSchema = z.object({
  summary: z.string(),
  key_insights: z.array(z.string()),
  recommendations: z.array(z.string()),
  caveats: z.array(z.string()),
});
export type ResearchOutput = z.infer<typeof researchOutputSchema>;

export const PLAN_SCOPES = ["day", "week"] as const;
export type PlanScope = (typeof PLAN_SCOPES)[number];
export const planInputSchema = z.object({
  scope: z.enum(PLAN_SCOPES),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export const planOutputSchema = z.object({
  overview: z.string(),
  schedule: z.array(z.object({ day: z.string(), items: z.array(z.string()) })),
  tips: z.array(z.string()),
});
export type PlanOutput = z.infer<typeof planOutputSchema>;

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(8000),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export const chatRequestSchema = z.object({ messages: z.array(chatMessageSchema).min(1).max(40) });

const bullets = (items: string[]) => (items.length ? items.map((i) => `• ${i}`).join("\n") : "None identified.");

export const formatDecisions = (o: MeetingOutput) => bullets(o.decisions);
export const formatActionItems = (o: MeetingOutput) =>
  bullets(o.action_items.map((a) => `${a.task} — Owner: ${a.owner} — Due: ${a.deadline}`));
export const formatDeadlines = (o: MeetingOutput) => bullets(o.deadlines.map((d) => `${d.date}: ${d.item}`));
export const formatList = bullets;
export const formatPlan = (o: PlanOutput) =>
  [
    o.overview,
    ...o.schedule.map((d) => `${d.day}\n${bullets(d.items)}`),
    o.tips.length ? `Tips\n${bullets(o.tips)}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
