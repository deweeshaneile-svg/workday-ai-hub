import { cn } from "@/lib/utils";

/** The app's mark. Keep in sync with public/favicon.svg. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-sidebar-primary" />
      <path
        d="M32 12l5.2 14.8L52 32l-14.8 5.2L32 52l-5.2-14.8L12 32l14.8-5.2z"
        className="fill-sidebar-primary-foreground"
      />
    </svg>
  );
}
