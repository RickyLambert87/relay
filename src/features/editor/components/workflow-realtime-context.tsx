"use client";

import { useInngestSubscription } from "@inngest/realtime/hooks";
import { createContext, useCallback, useContext, useMemo } from "react";
import type { NodeStatus } from "@/components/react-flow/node-status-indicator";
import { fetchWorkflowRealtimeToken } from "@/features/executions/actions";

interface WorkflowRealtimeContextValue {
  statusByNodeId: Record<string, NodeStatus>;
}

const WorkflowRealtimeContext = createContext<WorkflowRealtimeContextValue>({
  statusByNodeId: {},
});

/**
 * Opens ONE authenticated, tenant-scoped Inngest Realtime subscription for the
 * active workflow instead of one connection per canvas node.
 */
export function WorkflowRealtimeProvider({
  workflowId,
  children,
}: {
  workflowId: string;
  children: React.ReactNode;
}) {
  const refreshToken = useCallback(
    () => fetchWorkflowRealtimeToken(workflowId),
    [workflowId],
  );

  const { data } = useInngestSubscription({
    refreshToken,
    enabled: Boolean(workflowId),
  });

  const statusByNodeId = useMemo(() => {
    const latestByNode = new Map<
      string,
      { status: NodeStatus; createdAt: number }
    >();

    if (data?.length) {
      for (const msg of data) {
        if (msg.kind !== "data" || msg.topic !== "status") {
          continue;
        }
        const nodeId = msg.data?.nodeId;
        const status = msg.data?.status as NodeStatus | undefined;
        if (!nodeId || !status) {
          continue;
        }
        const timestamp = new Date(msg.createdAt).getTime();
        const existing = latestByNode.get(nodeId);
        if (!existing || timestamp >= existing.createdAt) {
          latestByNode.set(nodeId, { status, createdAt: timestamp });
        }
      }
    }

    const map: Record<string, NodeStatus> = {};
    for (const [nodeId, entry] of latestByNode.entries()) {
      map[nodeId] = entry.status;
    }
    return map;
  }, [data]);

  return (
    <WorkflowRealtimeContext.Provider value={{ statusByNodeId }}>
      {children}
    </WorkflowRealtimeContext.Provider>
  );
}

export function useWorkflowNodeStatus(nodeId: string): NodeStatus {
  const { statusByNodeId } = useContext(WorkflowRealtimeContext);
  return statusByNodeId[nodeId] ?? "initial";
}
