import type { NodeExecutor } from "@/features/executions/types";

type StripeTriggerData = Record<string, unknown>;

export const stripeTriggerExecutor: NodeExecutor<StripeTriggerData> = async ({
  nodeId,
  context,
  step,
  publishStatus,
}) => {
  await publishStatus(nodeId, "loading");
  const result = await step.run(
    `stripe-trigger-${nodeId}`,
    async () => context,
  );
  await publishStatus(nodeId, "success");
  return result;
};
