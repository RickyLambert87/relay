"use client";

import { useAtom, useAtomValue } from "jotai";
import { SaveIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ThemeMotionControls } from "@/components/theme-and-motion-provider";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  useSuspenseWorkflow,
  useUpdateWorkflow,
  useUpdateWorkflowName,
} from "@/features/workflows/hooks/use-workflows";
import type { NodeType } from "@/generated/prisma";
import { editorAtom, isEditorDirtyAtom } from "../store/atoms";

export const EditorSaveButton = ({ workflowId }: { workflowId: string }) => {
  const editor = useAtomValue(editorAtom);
  const [isDirty, setIsDirty] = useAtom(isEditorDirtyAtom);
  const saveWorkflow = useUpdateWorkflow();

  const handleSave = () => {
    if (!editor) {
      return;
    }

    const nodes = editor.getNodes().map((n) => ({
      id: n.id,
      type: (n.type || "INITIAL") as NodeType,
      position: n.position,
      data: n.data,
    }));
    const edges = editor.getEdges().map((e) => ({
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle,
      targetHandle: e.targetHandle,
    }));

    saveWorkflow.mutate(
      {
        id: workflowId,
        nodes,
        edges,
      },
      {
        onSuccess: () => {
          setIsDirty(false);
        },
      },
    );
  };

  return (
    <div className="flex items-center gap-2">
      <span
        className={
          isDirty
            ? "hidden rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary sm:inline-flex"
            : "hidden rounded-full bg-[var(--cat-local-ai)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cat-local-ai)] sm:inline-flex"
        }
      >
        {isDirty ? "● Unsaved changes" : "✓ Saved"}
      </span>
      <Button
        size="sm"
        variant={isDirty ? "default" : "outline"}
        onClick={handleSave}
        disabled={saveWorkflow.isPending}
      >
        <SaveIcon className="size-4" />
        Save
      </Button>
    </div>
  );
};

export const EditorNameInput = ({ workflowId }: { workflowId: string }) => {
  const { data: workflow } = useSuspenseWorkflow(workflowId);
  const updateWorkflow = useUpdateWorkflowName();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(workflow.name);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (workflow.name) {
      setName(workflow.name);
    }
  }, [workflow.name]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === workflow.name) {
      setName(workflow.name);
      setIsEditing(false);
      return;
    }

    try {
      await updateWorkflow.mutateAsync({
        id: workflowId,
        name: trimmed,
      });
    } catch {
      setName(workflow.name);
    } finally {
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setName(workflow.name);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <Input
        disabled={updateWorkflow.isPending}
        ref={inputRef}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className="h-7 w-auto min-w-[120px] px-2"
      />
    );
  }

  return (
    <BreadcrumbItem>
      <button
        type="button"
        onClick={() => setIsEditing(true)}
        className="cursor-pointer font-semibold text-foreground transition-colors hover:text-primary"
      >
        {workflow.name}
      </button>
    </BreadcrumbItem>
  );
};

export const EditorBreadcrumbs = ({ workflowId }: { workflowId: string }) => {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link prefetch href="/workflows">
              Workflows
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <EditorNameInput workflowId={workflowId} />
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export const EditorHeader = ({ workflowId }: { workflowId: string }) => {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-sidebar px-4">
      <SidebarTrigger />
      <div className="flex w-full flex-row items-center justify-between gap-x-3">
        <EditorBreadcrumbs workflowId={workflowId} />
        <div className="ml-auto flex items-center gap-2">
          <ThemeMotionControls />
          <EditorSaveButton workflowId={workflowId} />
        </div>
      </div>
    </header>
  );
};
