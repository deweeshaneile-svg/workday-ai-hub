import { z } from "zod";

export const PRIORITIES = ["high", "medium", "low"] as const;
export type Priority = (typeof PRIORITIES)[number];

export interface Task {
  id: string;
  title: string;
  notes: string;
  priority: Priority;
  /** YYYY-MM-DD, or null when the task has no deadline. */
  due_date: string | null;
  completed: boolean;
  created_at: string;
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const newTaskSchema = z.object({
  title: z.string().trim().min(1, "Give the task a title.").max(200),
  notes: z.string().trim().max(1000).default(""),
  priority: z.enum(PRIORITIES),
  due_date: isoDate.nullable(),
});
export type NewTask = z.infer<typeof newTaskSchema>;

export const taskUpdateSchema = z.object({
  id: z.string().uuid(),
  completed: z.boolean().optional(),
  priority: z.enum(PRIORITIES).optional(),
  due_date: isoDate.nullable().optional(),
});

/** Today's date in the viewer's own time zone, as YYYY-MM-DD. */
export function localISODate(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface TaskBuckets {
  overdue: Task[];
  today: Task[];
  /** Due in the six days after today. */
  week: Task[];
  later: Task[];
  unscheduled: Task[];
  done: Task[];
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (a, b) =>
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
      (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") ||
      a.created_at.localeCompare(b.created_at),
  );
}

/** Sorts tasks into the daily and weekly views. `today` is YYYY-MM-DD. */
export function bucketTasks(tasks: Task[], today: string): TaskBuckets {
  const weekEnd = addDays(today, 6);
  const b: TaskBuckets = { overdue: [], today: [], week: [], later: [], unscheduled: [], done: [] };
  for (const t of sortTasks(tasks)) {
    if (t.completed) b.done.push(t);
    else if (!t.due_date) b.unscheduled.push(t);
    else if (t.due_date < today) b.overdue.push(t);
    else if (t.due_date === today) b.today.push(t);
    else if (t.due_date <= weekEnd) b.week.push(t);
    else b.later.push(t);
  }
  return b;
}
