import { CheckCircle2Icon, Loader2Icon, XCircleIcon } from "lucide-react";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import type { NodeStatus } from "./node-status-indicator";

export type NodeCategory = "trigger" | "local-ai" | "cloud-ai" | "action";

const CATEGORY_STRIP: Record<NodeCategory, string> = {
  trigger: "before:bg-[var(--cat-trigger)]",
  "local-ai": "before:bg-[var(--cat-local-ai)]",
  "cloud-ai": "before:bg-[var(--cat-cloud-ai)]",
  action: "before:bg-[var(--cat-action)]",
};

interface BaseNodeProps extends HTMLAttributes<HTMLDivElement> {
  status?: NodeStatus;
  category?: NodeCategory;
}

export const BaseNode = forwardRef<HTMLDivElement, BaseNodeProps>(
  ({ className, status, category, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="base-node"
      className={cn(
        "relative overflow-hidden rounded-md border border-border bg-card text-card-foreground shadow-sm transition-colors hover:border-primary/50 hover:bg-accent/50",
        category &&
          "pl-1 before:absolute before:inset-y-0 before:left-0 before:w-1 before:content-['']",
        category && CATEGORY_STRIP[category],
        className,
      )}
      {...props}
    >
      {props.children}
      {status === "error" && (
        <XCircleIcon className="absolute right-1 bottom-1 size-2.5 stroke-[2.5] text-destructive" />
      )}
      {status === "success" && (
        <CheckCircle2Icon className="absolute right-1 bottom-1 size-2.5 stroke-[2.5] text-[var(--cat-local-ai)]" />
      )}
      {status === "loading" && (
        <Loader2Icon className="absolute right-1 bottom-1 size-2.5 animate-spin stroke-[2.5] text-primary" />
      )}
    </div>
  ),
);
BaseNode.displayName = "BaseNode";

export const BaseNodeHeader = forwardRef<
  HTMLElement,
  HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <header
    ref={ref}
    {...props}
    className={cn(
      "mx-0 my-0 -mb-1 flex flex-row items-center justify-between gap-2 px-3 py-2",
      className,
    )}
  />
));
BaseNodeHeader.displayName = "BaseNodeHeader";

export const BaseNodeHeaderTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    data-slot="base-node-title"
    className={cn("select-none flex-1 font-semibold", className)}
    {...props}
  />
));
BaseNodeHeaderTitle.displayName = "BaseNodeHeaderTitle";

export const BaseNodeContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="base-node-content"
    className={cn("flex flex-col gap-y-2 p-3", className)}
    {...props}
  />
));
BaseNodeContent.displayName = "BaseNodeContent";

export const BaseNodeFooter = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="base-node-footer"
    className={cn(
      "flex flex-col items-center gap-y-2 border-t px-3 pb-3 pt-2",
      className,
    )}
    {...props}
  />
));
BaseNodeFooter.displayName = "BaseNodeFooter";
