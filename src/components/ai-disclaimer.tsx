import { ShieldCheck } from "lucide-react";

import { AI_DISCLAIMER } from "@/lib/app-info";
import { cn } from "@/lib/utils";

export function AiDisclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 text-xs leading-relaxed text-muted-foreground", className)}>
      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
      <span>
        <span className="font-medium text-foreground">Responsible AI: </span>
        {AI_DISCLAIMER}
      </span>
    </p>
  );
}
