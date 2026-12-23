import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarCheck, CalendarDays, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { EditableOutput } from "@/components/editable-output";
import { ErrorNotice, OutputPanel, PageHeader, Panel } from "@/components/tool-parts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAiAction } from "@/hooks/use-ai-action";
import { TASKS_KEY, useTasks } from "@/hooks/use-tasks";
import { useToday } from "@/hooks/use-today";
import { planTasks } from "@/lib/ai.functions";
import { formatPlan, type PlanOutput, type PlanScope } from "@/lib/ai/schemas";
import { pageHead } from "@/lib/app-info";
import { bucketTasks, newTaskSchema, PRIORITIES, type Priority, type Task } from "@/lib/tasks";
import { createTask, deleteTask, updateTask } from "@/lib/tasks.functions";
import { cn } from "@/lib/utils";

const DESCRIPTION = "Add tasks with priorities and deadlines, then let AI organise your day or week.";

export const Route = createFileRoute("/_authenticated/tasks")({
  head: () => pageHead("AI Task Planner", DESCRIPTION),
  component: TasksPage,
});

const PRIORITY_STYLE: Record<Priority, string> = {
  high: "border-destructive/30 bg-destructive/10 text-destructive",
  medium: "border-brand/30 bg-brand-soft text-secondary-foreground",
  low: "border-border bg-muted text-muted-foreground",
};

function formatDue(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

function TaskRow({ task, today }: { task: Task; today: string }) {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: TASKS_KEY });
  const update = useMutation({ mutationFn: useServerFn(updateTask), onSuccess: refresh, onError: (e) => toast.error(e.message) });
  const remove = useMutation({ mutationFn: useServerFn(deleteTask), onSuccess: refresh, onError: (e) => toast.error(e.message) });
  const overdue = !task.completed && task.due_date !== null && task.due_date < today;

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-lg border bg-card p-3">
      <Checkbox
        className="mt-0.5"
        checked={task.completed}
        disabled={update.isPending}
        aria-label={`Mark "${task.title}" as ${task.completed ? "not done" : "done"}`}
        onCheckedChange={(v) => update.mutate({ data: { id: task.id, completed: v === true } })}
      />
      <div className="min-w-0">
        <p className={cn("text-sm font-medium text-foreground", task.completed && "text-muted-foreground line-through")}>{task.title}</p>
        {task.notes ? <p className="mt-0.5 text-xs text-muted-foreground">{task.notes}</p> : null}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={cn("capitalize", PRIORITY_STYLE[task.priority])}>{task.priority}</Badge>
          {task.due_date ? (
            <span className={cn("flex items-center gap-1 text-xs text-muted-foreground", overdue && "font-medium text-destructive")}>
              <CalendarDays className="size-3.5" />
              {overdue ? "Overdue · " : ""}{formatDue(task.due_date)}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">No deadline</span>
          )}
        </div>
      </div>
      <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-destructive" disabled={remove.isPending} aria-label={`Delete "${task.title}"`} onClick={() => remove.mutate({ data: { id: task.id } })}>
        {remove.isPending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
      </Button>
    </li>
  );
}

function TaskGroup({ title, tasks, today }: { title: string; tasks: Task[]; today: string }) {
  if (tasks.length === 0) return null;
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title} · {tasks.length}</h3>
      <ul className="space-y-2">{tasks.map((t) => <TaskRow key={t.id} task={t} today={today} />)}</ul>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">{text}</p>;
}

function AddTaskForm() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [due, setDue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const create = useMutation({
    mutationFn: useServerFn(createTask),
    onSuccess: () => {
      setTitle("");
      setNotes("");
      setDue("");
      toast.success("Task added");
      return qc.invalidateQueries({ queryKey: TASKS_KEY });
    },
    onError: (e) => setError(e.message),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = newTaskSchema.safeParse({ title, notes, priority, due_date: due || null });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Please check the task.");
    create.mutate({ data: parsed.data });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="task-title">Task</Label>
        <Input id="task-title" placeholder="e.g. Prepare slides for client review" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Select value={priority} onValueChange={(v) => { const p = PRIORITIES.find((x) => x === v); if (p) setPriority(p); }}>
            <SelectTrigger id="task-priority" className="capitalize"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PRIORITIES.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="task-due">Deadline</Label>
          <Input id="task-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="task-notes">Notes (optional)</Label>
        <Input id="task-notes" placeholder="Anything helpful to remember" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      {error ? <ErrorNotice message={error} /> : null}
      <Button type="submit" disabled={create.isPending}>
        {create.isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
        {create.isPending ? "Adding…" : "Add task"}
      </Button>
    </form>
  );
}

function TasksPage() {
  const today = useToday();
  const tasks = useTasks();
  const [plan, setPlan] = useState<string | null>(null);
  const ai = useAiAction(useServerFn(planTasks), (o: PlanOutput) => setPlan(formatPlan(o)));
  const buckets = today && tasks.data ? bucketTasks(tasks.data, today) : null;

  const askPlan = (scope: PlanScope) => {
    if (today) ai.submit({ scope, today });
  };

  return (
    <>
      <PageHeader icon={CalendarCheck} title="AI Task Planner" description={DESCRIPTION} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Panel title="Add a task"><AddTaskForm /></Panel>
          <OutputPanel
            title="AI schedule"
            pending={ai.pending}
            pendingLabel="Organising your tasks…"
            error={ai.error}
            {...(ai.retry ? { onRetry: ai.retry } : {})}
            emptyHint="Ask AI to turn your open tasks into a plan for today or the week."
            hasResult={plan !== null}
          >
            {plan !== null ? <EditableOutput label="Suggested plan" rows={14} value={plan} onChange={setPlan} /> : null}
          </OutputPanel>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => askPlan("day")} disabled={ai.pending || !today}>
              <Sparkles className="size-4" /> Plan my day
            </Button>
            <Button variant="outline" onClick={() => askPlan("week")} disabled={ai.pending || !today}>
              <Sparkles className="size-4" /> Plan my week
            </Button>
          </div>
        </div>

        <Panel title="Your schedule">
          {tasks.isError ? (
            <ErrorNotice message="Your tasks could not be loaded. Check your connection and try again." onRetry={() => void tasks.refetch()} />
          ) : !buckets || !today ? (
            <div className="space-y-2" role="status" aria-label="Loading tasks">
              <Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <Tabs defaultValue="today">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="today">Today</TabsTrigger>
                <TabsTrigger value="week">This week</TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
              <TabsContent value="today" className="mt-4 space-y-4">
                <TaskGroup title="Overdue" tasks={buckets.overdue} today={today} />
                <TaskGroup title="Due today" tasks={buckets.today} today={today} />
                {buckets.overdue.length + buckets.today.length === 0 ? <Empty text="Nothing is due today." /> : null}
              </TabsContent>
              <TabsContent value="week" className="mt-4 space-y-4">
                <TaskGroup title="Overdue" tasks={buckets.overdue} today={today} />
                <TaskGroup title="Due today" tasks={buckets.today} today={today} />
                <TaskGroup title="Next six days" tasks={buckets.week} today={today} />
                {buckets.overdue.length + buckets.today.length + buckets.week.length === 0 ? <Empty text="Nothing is due this week." /> : null}
              </TabsContent>
              <TabsContent value="all" className="mt-4 space-y-4">
                <TaskGroup title="Overdue" tasks={buckets.overdue} today={today} />
                <TaskGroup title="Due today" tasks={buckets.today} today={today} />
                <TaskGroup title="Next six days" tasks={buckets.week} today={today} />
                <TaskGroup title="Later" tasks={buckets.later} today={today} />
                <TaskGroup title="No deadline" tasks={buckets.unscheduled} today={today} />
                <TaskGroup title="Done" tasks={buckets.done} today={today} />
                {tasks.data?.length === 0 ? <Empty text="No tasks yet. Add your first one." /> : null}
              </TabsContent>
            </Tabs>
          )}
        </Panel>
      </div>
    </>
  );
}
