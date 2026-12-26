import { useSuspenseQuery } from "@tanstack/react-query";
import { ExecutionStatus } from "@/generated/prisma";
import { useTRPC } from "@/trpc/client";
import { useExecutionsParams } from "./use-executions-params";

export const useSuspenseExecutions = () => {
  const trpc = useTRPC();
  const [params] = useExecutionsParams();

  return useSuspenseQuery(trpc.executions.getMany.queryOptions(params));
};

export const useSuspenseExecution = (id: string) => {
  const trpc = useTRPC();
  return useSuspenseQuery({
    ...trpc.executions.getOne.queryOptions({ id }),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === ExecutionStatus.RUNNING ? 2500 : false;
    },
  });
};
