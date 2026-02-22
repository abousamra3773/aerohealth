import { Plane, Bell, type LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TopNavProps {
  title?: string;
  icon?: LucideIcon;
}

export function TopNav({ title = "Fleet Overview", icon: Icon = Plane }: TopNavProps) {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-4" data-testid="top-nav">
      <div className="flex items-center gap-3">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <div className="hidden sm:flex items-center gap-2">
          <Icon className="h-5 w-5 text-[#4A6FA5]" />
          <h1 className="text-lg font-semibold" data-testid="text-page-title">{title}</h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden md:block text-sm text-muted-foreground" data-testid="text-date">{today}</span>
        <Button size="icon" variant="ghost" className="relative" data-testid="button-notifications">
          <Bell className="h-4 w-4" />
          <Badge className="no-default-active-elevate absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] bg-red-500 dark:bg-red-500 text-white border-0">3</Badge>
        </Button>
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-[#4A6FA5] text-white text-xs">FM</AvatarFallback>
          </Avatar>
          <span className="hidden sm:block text-sm font-medium" data-testid="text-user-name">Fleet Manager</span>
        </div>
      </div>
    </header>
  );
}
