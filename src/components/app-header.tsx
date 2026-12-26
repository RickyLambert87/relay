import { ThemeMotionControls } from "@/components/theme-and-motion-provider";
import { SidebarTrigger } from "@/components/ui/sidebar";

export const AppHeader = () => {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-sidebar px-4">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
          Relay · Obsidian Signal Studio
        </span>
      </div>
      <ThemeMotionControls />
    </header>
  );
};
