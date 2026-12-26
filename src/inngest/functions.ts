import { NonRetriableError } from "inngest";
import { getExecutor } from "@/features/executions/lib/executor-registry";
import { ExecutionStatus, type NodeType } from "@/generated/prisma";
import prisma from "@/lib/db";
import { workflowExecutionChannel } from "./channels/workflow-execution";
import { inngest } from "./client";
import { topologicalSort } from "./utils";

export const executeWorkflow = inngest.createFunction(
  {
    id: "execute-workflow",
    retries: process.env.NODE_ENV === "production" ? 3 : 0,
    onFailure: async ({ event }) => {
      const originalEventId = event.data.event.id;
      if (!originalEventId) {
        return;
      }

      await prisma.execution.updateMany({
        where: { inngestEventId: originalEventId },
        data: {
          status: ExecutionStatus.FAILED,
          completedAt: new Date(),
          error: event.data.error.message,
          errorStack:
            process.env.NODE_ENV === "development"
              ? event.data.error.stack
              : undefined,
        },
      });
    },
  },
  {
    event: "workflows/execute.workflow",
  },
  async ({ event, step, publish }) => {
    const inngestEventId = event.id;
    const workflowId = event.data.workflowId as string | undefined;

    if (!inngestEventId || !workflowId) {
      throw new NonRetriableError("Event ID or workflow ID is missing");
    }

    const { sortedNodes, userId } = await step.run(
      "prepare-workflow",
      async () => {
        const workflow = await prisma.workflow.findUnique({
          where: { id: workflowId },
          include: {
            nodes: true,
            connections: true,
          },
        });

        if (!workflow) {
          throw new NonRetriableError(`Workflow not found: ${workflowId}`);
        }

        return {
          sortedNodes: topologicalSort(workflow.nodes, workflow.connections),
          userId: workflow.userId,
        };
      },
    );

    await step.run("create-execution", async () => {
      return prisma.execution.create({
        data: {
          workflowId,
          inngestEventId,
        },
      });
    });

    const publishStatus = async (
      nodeId: string,
      status: "loading" | "success" | "error",
    ) => {
      await publish(
        workflowExecutionChannel(workflowId).status({
          nodeId,
          status,
        }),
      );
    };

    let context: Record<string, unknown> =
      (event.data.initialData as Record<string, unknown> | undefined) || {};

    for (const node of sortedNodes) {
      const executor = getExecutor(node.type as NodeType);
      context = await executor({
        data: (node.data as Record<string, unknown>) || {},
        nodeId: node.id,
        workflowId,
        userId,
        context,
        step,
        publishStatus,
      });
    }

    await step.run("update-execution", async () => {
      return prisma.execution.update({
        where: { inngestEventId, workflowId },
        data: {
          status: ExecutionStatus.SUCCESS,
          completedAt: new Date(),
          output: context as object,
        },
      });
    });

    return {
      workflowId,
      result: context,
    };
  },
);
