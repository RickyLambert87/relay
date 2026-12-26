"use client";

import { useAtom, useAtomValue } from "jotai";
import { SaveIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <div className="flex items-center gap-2.5">
      <span
        className={
          isDirty
            ? "hidden rounded-full border border-primary/45 bg-primary/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-primary uppercase sm:inline-flex"
            : "hidden rounded-full border border-[var(--cat-local-ai)]/35 bg-[var(--cat-local-ai)]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--cat-local-ai)] uppercase sm:inline-flex"
        }
      >
        {isDirty ? "Unsaved Changes" : "Locked · Saved"}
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
        className="font-display h-8 w-auto min-w-[140px] px-2 text-base font-bold"
      />
    );
  }

  return (
    <BreadcrumbItem>
      <button
        type="button"
        onClick={() => setIsEditing(true)}
        className="font-display cursor-pointer text-base font-bold text-foreground transition-colors hover:text-primary"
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
            <Link
              prefetch
              href="/workflows"
              className="font-display text-xs font-extrabold tracking-[0.14em] text-primary uppercase"
            >
              RELAY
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
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-[var(--console-walnut)] px-5">
      <EditorBreadcrumbs workflowId={workflowId} />
      <EditorSaveButton workflowId={workflowId} />
    </header>
  );
};
