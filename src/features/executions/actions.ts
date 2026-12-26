"use server";

import { getSubscriptionToken, type Realtime } from "@inngest/realtime";
import { workflowExecutionChannel } from "@/inngest/channels/workflow-execution";
import { inngest } from "@/inngest/client";
import { requireAuth } from "@/lib/auth-utils";
import prisma from "@/lib/db";

export type WorkflowExecutionToken = Realtime.Token<
  ReturnType<typeof workflowExecutionChannel>,
  ["status"]
>;

/**
 * Mints a tenant-isolated Inngest Realtime subscription token scoped to a
 * single workflow owned by the authenticated user.
 */
export async function fetchWorkflowRealtimeToken(
  workflowId: string,
): Promise<WorkflowExecutionToken> {
  const session = await requireAuth();

  await prisma.workflow.findUniqueOrThrow({
    where: {
      id: workflowId,
      userId: session.user.id,
    },
    select: { id: true },
  });

  return getSubscriptionToken(inngest, {
    channel: workflowExecutionChannel(workflowId),
    topics: ["status"],
  });
}
