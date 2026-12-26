"use client";

import type { NodeStatus } from "@/components/react-flow/node-status-indicator";
import { useWorkflowNodeStatus } from "@/features/editor/components/workflow-realtime-context";

export function useNodeStatus(nodeId: string): NodeStatus {
  return useWorkflowNodeStatus(nodeId);
}
