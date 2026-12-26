"use client";

import * as React from "react";
import {
  BarChart3,
  ClipboardList,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/app-1-utils/sidebar";
import { app1User } from "@/components/ui/app-1-utils/app-1-data";

const PRIMARY_NAV = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Projects", icon: FolderKanban },
  { label: "Tasks", icon: ClipboardList },
  { label: "Analytics", icon: BarChart3 },
  { label: "Team", icon: Users },
] as const;

const SECONDARY_NAV = [
  { label: "Settings", icon: Settings },
  { label: "Help", icon: HelpCircle },
] as const;

export function App1Sidebar() {
  const { open, setOpenMobile } = useSidebar();
  const [active, setActive] = React.useState<string>("Dashboard");

  const handleSelect = (label: string) => {
    setActive(label);
    setOpenMobile(false);
  };

  return (
    <Sidebar>
      <SidebarHeader className="h-16 flex-row items-center gap-2.5 border-b border-sidebar-border px-4">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <LayoutDashboard className="size-4" aria-hidden />
        </div>
        {open ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Workspace</p>
            <p className="truncate text-xs text-muted-foreground">
              Operations hub
            </p>
          </div>
        ) : null}
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Main navigation" className="flex flex-col gap-1">
          {PRIMARY_NAV.map((item) => {
            const isActive = active === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelect(item.label)}
                title={!open ? item.label : undefined}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                  !open && "justify-center px-0"
                )}
              >
                <item.icon className="size-4 shrink-0" aria-hidden />
                {open ? <span className="truncate">{item.label}</span> : null}
              </button>
            );
          })}
        </nav>

        <nav
          aria-label="Secondary navigation"
          className="mt-auto flex flex-col gap-1 pt-4"
        >
          {SECONDARY_NAV.map((item) => {
            const isActive = active === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelect(item.label)}
                title={!open ? item.label : undefined}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                  !open && "justify-center px-0"
                )}
              >
                <item.icon className="size-4 shrink-0" aria-hidden />
                {open ? <span className="truncate">{item.label}</span> : null}
              </button>
            );
          })}
        </nav>
      </SidebarContent>

      <SidebarFooter>
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-lg p-1.5",
            !open && "justify-center p-0"
          )}
        >
          <Avatar className="size-8 shrink-0">
            <AvatarImage
              src={app1User.avatar}
              alt={app1User.name}
              className="object-[50%_15%]"
            />
            <AvatarFallback className="text-xs">
              {app1User.initials}
            </AvatarFallback>
          </Avatar>
          {open ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{app1User.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {app1User.role}
              </p>
            </div>
          ) : null}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
