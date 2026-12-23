import { ManageAccountButton, SignOutButton } from "@lovable.dev/lovable-auth-js";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { LogOut, UserCog } from "lucide-react";
import { useState } from "react";

import { BrandMark } from "@/components/brand-mark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { lovable } from "@/integrations/lovable-client";
import { APP_SHORT_NAME } from "@/lib/app-info";
import { DASHBOARD, FEATURES, type Feature } from "@/lib/features";

function NavItem({ item }: { item: Feature }) {
  const { setOpenMobile } = useSidebar();
  const active = useRouterState({ select: (s) => s.location.pathname === item.url });
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
        <Link to={item.url} onClick={() => setOpenMobile(false)}>
          <item.icon className="size-4" />
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function UserPanel() {
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const [error, setError] = useState<string | null>(null);
  if (!session) return null;
  const { name, email, image } = session.user;
  const label = name || email || "Signed in";

  return (
    <div className="space-y-3 group-data-[collapsible=icon]:hidden">
      <div className="flex items-center gap-2">
        <Avatar className="size-8">
          {image ? <AvatarImage src={image} alt="" /> : null}
          <AvatarFallback className="bg-sidebar-primary text-xs text-sidebar-primary-foreground">
            {label.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-sidebar-accent-foreground">{label}</p>
          {name && email ? <p className="truncate text-xs text-sidebar-foreground/70">{email}</p> : null}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ManageAccountButton client={lovable.auth} locale="en" onError={(e) => setError(e.message)}>
          <Button variant="ghost" size="sm" className="justify-start hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            <UserCog className="size-4" />
            Account
          </Button>
        </ManageAccountButton>
        <SignOutButton
          client={lovable.auth}
          callbackURL="/"
          onSignedOut={() => {
            void router.invalidate();
          }}
          onError={(e) => setError(e.message)}
        >
          <Button variant="ghost" size="sm" className="justify-start hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            <LogOut className="size-4" />
            Sign out
          </Button>
        </SignOutButton>
      </div>
      {error ? <p className="text-xs text-sidebar-foreground">{error}</p> : null}
    </div>
  );
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-1 py-2">
          <BrandMark />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate font-display text-sm font-bold text-sidebar-accent-foreground">{APP_SHORT_NAME}</p>
            <p className="truncate text-xs text-sidebar-foreground/70">AI productivity suite</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <NavItem item={DASHBOARD} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>AI tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {FEATURES.map((item) => (
                <NavItem key={item.url} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <UserPanel />
      </SidebarFooter>
    </Sidebar>
  );
}
