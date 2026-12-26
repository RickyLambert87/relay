import type { NodeExecutor } from "@/features/executions/types";

type ManualTriggerData = Record<string, unknown>;

export const manualTriggerExecutor: NodeExecutor<ManualTriggerData> = async ({
  nodeId,
  context,
  step,
  publishStatus,
}) => {
  await publishStatus(nodeId, "loading");
  const result = await step.run(
    `manual-trigger-${nodeId}`,
    async () => context,
  );
  await publishStatus(nodeId, "success");
  return result;
};
