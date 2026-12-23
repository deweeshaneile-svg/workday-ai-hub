import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { runStructured } from "./ai/gateway.server";
import { emailPrompt, meetingPrompt, planPrompt, researchPrompt } from "./ai/prompts.server";
import {
  emailInputSchema,
  emailOutputSchema,
  meetingInputSchema,
  meetingOutputSchema,
  planInputSchema,
  planOutputSchema,
  researchInputSchema,
  researchOutputSchema,
  type AiResult,
  type PlanOutput,
} from "./ai/schemas";

// Every function requires a signed-in user, so only people with an account can use AI.

export const generateEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => emailInputSchema.parse(d))
  .handler(({ data }) => runStructured(emailPrompt, data, (v) => emailOutputSchema.parse(v)));

export const summarizeMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => meetingInputSchema.parse(d))
  .handler(({ data }) => runStructured(meetingPrompt, data, (v) => meetingOutputSchema.parse(v)));

export const researchTopic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => researchInputSchema.parse(d))
  .handler(({ data }) => runStructured(researchPrompt, data, (v) => researchOutputSchema.parse(v)));

export const planTasks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => planInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<AiResult<PlanOutput>> => {
    const { data: tasks, error } = await context.supabase
      .from("tasks")
      .select("title, notes, priority, due_date")
      .eq("completed", false)
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("id")
      .limit(60);
    if (error) {
      console.error("Could not load tasks for planning", error);
      return { ok: false, error: "Your tasks could not be loaded. Please try again." };
    }
    if (tasks.length === 0) {
      return { ok: false, error: "Add at least one open task first, then ask for a plan." };
    }
    return runStructured(planPrompt, { scope: data.scope, today: data.today, tasks }, (v) =>
      planOutputSchema.parse(v),
    );
  });
