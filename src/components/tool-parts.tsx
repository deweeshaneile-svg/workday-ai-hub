import { AlertCircle, Loader2, Sparkles, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { AiDisclaimer } from "@/components/ai-disclaimer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function PageHeader({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

/** Input on the left, result on the right; stacked on phones. */
export function ToolLayout({ input, output }: { input: ReactNode; output: ReactNode }) {
  return <div className="grid items-start gap-6 lg:grid-cols-2">{input}{output}</div>;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="shadow-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

export function GenerateButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
      {pending ? pendingLabel : label}
    </Button>
  );
}

export function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertCircle className="size-4" />
      <AlertTitle>That didn't work</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        {onRetry ? (
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}

interface OutputProps {
  title: string;
  pending: boolean;
  pendingLabel: string;
  error: string | null;
  onRetry?: () => void;
  emptyHint: string;
  hasResult: boolean;
  children: ReactNode;
}

/** The result side of a tool: loading, error, empty and ready states. */
export function OutputPanel({ title, pending, pendingLabel, error, onRetry, emptyHint, hasResult, children }: OutputProps) {
  return (
    <Panel title={title}>
      {pending ? (
        <div className="space-y-3" role="status" aria-live="polite">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-brand" />
            {pendingLabel}
          </p>
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : error ? (
        <ErrorNotice message={error} {...(onRetry ? { onRetry } : {})} />
      ) : hasResult ? (
        <>
          {children}
          <AiDisclaimer className="border-t pt-4" />
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center">
          <Sparkles className="size-6 text-brand" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">{emptyHint}</p>
        </div>
      )}
    </Panel>
  );
}
