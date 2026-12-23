import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { newTaskSchema, taskUpdateSchema, type Priority, type Task } from "./tasks";

const COLUMNS = "id, title, notes, priority, due_date, completed, created_at";

function toPriority(value: string): Priority {
  return value === "high" || value === "low" ? value : "medium";
}

// Row-level rules in the database limit every query to the signed-in user's own tasks.

export const listTasks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Task[]> => {
    const { data, error } = await context.supabase
      .from("tasks")
      .select(COLUMNS)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(500);
    if (error) {
      console.error("listTasks failed", error);
      throw new Error("Your tasks could not be loaded.");
    }
    return data.map((t) => ({ ...t, priority: toPriority(t.priority) }));
  });

export const createTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => newTaskSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("tasks").insert({ ...data, user_id: context.userId });
    if (error) {
      console.error("createTask failed", error);
      throw new Error("The task could not be saved.");
    }
    return { ok: true };
  });

export const updateTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => taskUpdateSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { id, completed, priority, due_date } = data;
    const { error } = await context.supabase
      .from("tasks")
      .update({
        updated_at: new Date().toISOString(),
        ...(completed !== undefined ? { completed } : {}),
        ...(priority !== undefined ? { priority } : {}),
        ...(due_date !== undefined ? { due_date } : {}),
      })
      .eq("id", id);
    if (error) {
      console.error("updateTask failed", error);
      throw new Error("The task could not be updated.");
    }
    return { ok: true };
  });

export const deleteTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("tasks").delete().eq("id", data.id);
    if (error) {
      console.error("deleteTask failed", error);
      throw new Error("The task could not be deleted.");
    }
    return { ok: true };
  });
