"use client";

import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { CpuIcon } from "lucide-react";
import { memo, useState } from "react";
import { DEFAULT_LOCAL_AI_MODEL } from "@/config/ai-models";
import { useNodeStatus } from "../../hooks/use-node-status";
import { BaseExecutionNode } from "../base-execution-node";
import { LocalAiDialog, type LocalAiFormValues } from "./dialog";

type LocalAiNodeData = {
  variableName?: string;
  credentialId?: string;
  baseUrl?: string;
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

type LocalAiNodeType = Node<LocalAiNodeData>;

export const LocalAiNode = memo((props: NodeProps<LocalAiNodeType>) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { setNodes } = useReactFlow();

  const nodeStatus = useNodeStatus(props.id);

  const handleOpenSettings = () => setDialogOpen(true);

  const handleSubmit = (values: LocalAiFormValues) => {
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === props.id) {
          return {
            ...node,
            data: {
              ...node.data,
              ...values,
            },
          };
        }
        return node;
      }),
    );
  };

  const nodeData = props.data;
  const model = nodeData?.model || DEFAULT_LOCAL_AI_MODEL;
  const description = nodeData?.userPrompt
    ? `${model}: ${nodeData.userPrompt.slice(0, 42)}...`
    : "Not configured (127.0.0.1)";

  return (
    <>
      <LocalAiDialog
        nodeId={props.id}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon={CpuIcon}
        category="local-ai"
        name="Local Mac AI"
        status={nodeStatus}
        description={description}
        onSettings={handleOpenSettings}
        onDoubleClick={handleOpenSettings}
      />
    </>
  );
});

LocalAiNode.displayName = "LocalAiNode";
