import { channel, topic } from "@inngest/realtime";

export const workflowExecutionChannel = channel(
  (workflowId: string) => `workflow:${workflowId}`,
).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
  }>(),
);
