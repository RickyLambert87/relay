import { createId } from "@paralleldrive/cuid2";
import toposort from "toposort";
import type { Connection, Node } from "@/generated/prisma";
import { inngest } from "./client";

export const topologicalSort = (
  nodes: Node[],
  connections: Connection[],
): Node[] => {
  if (nodes.length === 0 || connections.length === 0) {
    return nodes;
  }

  const nodeIds = nodes.map((n) => n.id);
  const validNodeIds = new Set(nodeIds);

  const edges: [string, string][] = connections
    .filter(
      (conn) =>
        validNodeIds.has(conn.fromNodeId) &&
        validNodeIds.has(conn.toNodeId) &&
        conn.fromNodeId !== conn.toNodeId,
    )
    .map((conn) => [conn.fromNodeId, conn.toNodeId]);

  let sortedNodeIds: string[];
  try {
    // Use toposort.array so isolated nodes are preserved without creating self-cycles
    sortedNodeIds = toposort.array(nodeIds, edges);
  } catch (error) {
    if (error instanceof Error && error.message.includes("Cyclic")) {
      throw new Error("Workflow contains a cycle");
    }
    throw error;
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  return sortedNodeIds
    .map((id) => nodeMap.get(id))
    .filter((node): node is Node => Boolean(node));
};

export const sendWorkflowExecution = async (data: {
  workflowId: string;
  initialData?: Record<string, unknown>;
}) => {
  return inngest.send({
    name: "workflows/execute.workflow",
    data,
    id: createId(),
  });
};
