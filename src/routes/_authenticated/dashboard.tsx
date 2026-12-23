import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CalendarClock, CalendarDays, CheckCircle2, ShieldCheck, type LucideIcon } from "lucide-react";

import { ErrorNotice } from "@/components/tool-parts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks } from "@/hooks/use-tasks";
import { useToday } from "@/hooks/use-today";
import { lovable } from "@/integrations/lovable-client";
import { AI_DISCLAIMER, pageHead } from "@/lib/app-info";
import { FEATURES } from "@/lib/features";
import { bucketTasks } from "@/lib/tasks";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageHead("Dashboard", "Your tasks and AI tools in one place."),
  component: Dashboard,
});

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number | null }) {
  return (
    <Card className="shadow-card">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon className="size-5" /></div>
        <div className="min-w-0">
          {value === null ? <Skeleton className="h-7 w-8" /> : <p className="font-display text-2xl font-bold text-foreground">{value}</p>}
          <p className="truncate text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { data: session } = lovable.auth.useSession();
  const today = useToday();
  const tasks = useTasks();
  const buckets = today && tasks.data ? bucketTasks(tasks.data, today) : null;
  const firstName = session?.user.name?.split(" ")[0];
  const focus = buckets ? [...buckets.overdue, ...buckets.today].slice(0, 5) : [];
  const dateLabel = today
    ? new Date(`${today}T00:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })
    : "";

  return (
    <div className="space-y-8">
      <section className="bg-hero rounded-2xl px-6 py-8 text-navy-foreground sm:px-8">
        <p className="min-h-5 text-sm opacity-75">{dateLabel}</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
        <p className="mt-2 max-w-xl text-sm opacity-85">Write, summarise, plan, research and ask — all from one workspace.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild variant="secondary"><Link to="/tasks">Plan my day</Link></Button>
          <Button asChild variant="outline" className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground">
            <Link to="/chat">Ask the assistant</Link>
          </Button>
        </div>
      </section>

      <section aria-label="Task overview" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={CalendarClock} label="Due today" value={buckets ? buckets.today.length : null} />
        <Stat icon={CalendarDays} label="Due this week" value={buckets ? buckets.today.length + buckets.week.length : null} />
        <Stat icon={AlertTriangle} label="Overdue" value={buckets ? buckets.overdue.length : null} />
        <Stat icon={CheckCircle2} label="Completed" value={buckets ? buckets.done.length : null} />
      </section>
      {tasks.isError ? <ErrorNotice message="Your tasks could not be loaded." onRetry={() => void tasks.refetch()} /> : null}

      <section>
        <h2 className="mb-3 text-lg font-bold text-foreground">Your AI tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {FEATURES.map((f) => (
            <Link key={f.url} to={f.url} className="group rounded-xl outline-hidden focus-visible:ring-3 focus-visible:ring-ring">
              <Card className="h-full shadow-card transition-colors group-hover:border-brand/50">
                <CardContent className="flex h-full flex-col gap-3 p-5">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground"><f.icon className="size-5" /></div>
                  <div>
                    <h3 className="font-semibold text-foreground">{f.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{f.description}</p>
                  </div>
                  <span className="mt-auto flex items-center gap-1 text-sm font-medium text-brand">
                    Open <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader className="pb-3"><CardTitle className="text-base">Today's focus</CardTitle></CardHeader>
          <CardContent>
            {!buckets ? (
              <div className="space-y-2"><Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" /></div>
            ) : focus.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing due today. <Link to="/tasks" className="font-medium text-brand underline">Add a task</Link></p>
            ) : (
              <ul className="space-y-2">
                {focus.map((t) => (
                  <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border px-3 py-2">
                    <span className="truncate text-sm text-foreground">{t.title}</span>
                    <Badge variant="secondary" className="capitalize">{t.due_date && today && t.due_date < today ? "overdue" : t.priority}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card className="border-brand/30 bg-brand-soft shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="size-5 text-brand" /> Using AI responsibly</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-foreground">
            <p>{AI_DISCLAIMER}</p>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              <li>You stay accountable for what you send or decide.</li>
              <li>Check facts, names, dates and figures against a trusted source.</li>
              <li>Follow your organisation's policies on data and AI use.</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
