"use client";

import { NodeToolbar, Position } from "@xyflow/react";
import { SettingsIcon, TrashIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./ui/button";

interface WorkflowNodeProps {
  children: ReactNode;
  showToolbar?: boolean;
  onDelete?: () => void;
  onSettings?: () => void;
  name?: string;
  description?: string;
}

export function WorkflowNode({
  children,
  showToolbar = true,
  onDelete,
  onSettings,
  name,
  description,
}: WorkflowNodeProps) {
  return (
    <>
      {showToolbar && (
        <NodeToolbar className="flex items-center gap-1 rounded-md border border-border bg-card p-1 shadow-sm">
          <Button
            size="sm"
            variant="ghost"
            onClick={onSettings}
            aria-label={`Configure ${name || "node"}`}
            className="size-7 p-0"
          >
            <SettingsIcon className="size-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onDelete}
            aria-label={`Delete ${name || "node"}`}
            className="size-7 p-0 text-destructive hover:text-destructive"
          >
            <TrashIcon className="size-3.5" />
          </Button>
        </NodeToolbar>
      )}
      {children}
      {name && (
        <NodeToolbar
          position={Position.Bottom}
          isVisible
          className="max-w-[200px] text-center"
        >
          <p className="text-xs font-semibold text-foreground">{name}</p>
          {description && (
            <p className="truncate text-[11px] text-muted-foreground">
              {description}
            </p>
          )}
        </NodeToolbar>
      )}
    </>
  );
}
