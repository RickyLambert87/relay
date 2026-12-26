import type { GetStepTools, Inngest } from "inngest";

export type WorkflowContext = Record<string, unknown>;

export type StepTools = GetStepTools<Inngest.Any>;

export type PublishNodeStatusFn = (
  nodeId: string,
  status: "loading" | "success" | "error",
) => Promise<void>;

export interface NodeExecutorParams<TData = Record<string, unknown>> {
  data: TData;
  nodeId: string;
  workflowId: string;
  userId: string;
  context: WorkflowContext;
  step: StepTools;
  publishStatus: PublishNodeStatusFn;
}

export type NodeExecutor<TData = Record<string, unknown>> = (
  params: NodeExecutorParams<TData>,
) => Promise<WorkflowContext>;
