import type { NodeExecutor } from "@/features/executions/types";

type GoogleFormTriggerData = Record<string, unknown>;

export const googleFormTriggerExecutor: NodeExecutor<
  GoogleFormTriggerData
> = async ({ nodeId, context, step, publishStatus }) => {
  await publishStatus(nodeId, "loading");
  const result = await step.run(
    `google-form-trigger-${nodeId}`,
    async () => context,
  );
  await publishStatus(nodeId, "success");
  return result;
};
