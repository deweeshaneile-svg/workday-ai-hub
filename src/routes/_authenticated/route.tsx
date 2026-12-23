import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";

import { AiDisclaimer } from "@/components/ai-disclaimer";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DASHBOARD, FEATURES } from "@/lib/features";

// Everything under this folder needs a signed-in user and shares the dashboard frame.
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/" });
  },
  component: AppLayout,
});

function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = [DASHBOARD, ...FEATURES].find((f) => f.url === pathname);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-card/90 px-3 backdrop-blur-sm sm:px-6">
            <SidebarTrigger aria-label="Toggle navigation" />
            <p className="truncate text-sm font-semibold text-foreground">{current?.title ?? "Workspace"}</p>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
            <Outlet />
          </main>
          <footer className="border-t bg-card px-4 py-4 sm:px-6">
            <AiDisclaimer className="mx-auto max-w-6xl" />
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
