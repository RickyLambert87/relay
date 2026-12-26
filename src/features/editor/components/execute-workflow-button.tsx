"use client";

import { useAtom, useAtomValue } from "jotai";
import { PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useExecuteWorkflow,
  useUpdateWorkflow,
} from "@/features/workflows/hooks/use-workflows";
import type { NodeType } from "@/generated/prisma";
import { editorAtom, isEditorDirtyAtom } from "../store/atoms";

export const ExecuteWorkflowButton = ({
  workflowId,
}: {
  workflowId: string;
}) => {
  const editor = useAtomValue(editorAtom);
  const [isDirty, setIsDirty] = useAtom(isEditorDirtyAtom);
  const saveWorkflow = useUpdateWorkflow();
  const executeWorkflow = useExecuteWorkflow();

  const handleExecute = async () => {
    try {
      if (isDirty && editor) {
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
        await saveWorkflow.mutateAsync({ id: workflowId, nodes, edges });
        setIsDirty(false);
      }

      executeWorkflow.mutate({ id: workflowId });
    } catch {
      // Save mutation already shows a toast
    }
  };

  const isBusy = saveWorkflow.isPending || executeWorkflow.isPending;

  return (
    <Button
      size="lg"
      onClick={handleExecute}
      disabled={isBusy}
      className="font-display font-bold shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
    >
      <PlayIcon className="size-4" />
      {saveWorkflow.isPending ? "Saving…" : "Fire Signal"}
    </Button>
  );
};
