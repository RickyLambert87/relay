"use client";

import { formatDistanceToNow } from "date-fns";
import {
  EmptyView,
  EntityContainer,
  EntityHeader,
  EntityItem,
  EntityList,
  EntityPagination,
  ErrorView,
  LoadingView,
} from "@/components/entity-components";
import { type Execution, ExecutionStatus } from "@/generated/prisma";
import { cn } from "@/lib/utils";
import { useSuspenseExecutions } from "../hooks/use-executions";
import { useExecutionsParams } from "../hooks/use-executions-params";

export const ExecutionsList = () => {
  const executions = useSuspenseExecutions();

  return (
    <EntityList
      items={executions.data.items}
      getKey={(execution) => execution.id}
      renderItem={(execution) => <ExecutionItem data={execution} />}
      emptyView={<ExecutionsEmpty />}
    />
  );
};

export const ExecutionsHeader = () => {
  return (
    <EntityHeader
      title="VU Execution Log"
      description="Visual duration meters across active polling, completed signals, and failed runs"
    />
  );
};

export const ExecutionsPagination = () => {
  const executions = useSuspenseExecutions();
  const [params, setParams] = useExecutionsParams();

  return (
    <EntityPagination
      disabled={executions.isFetching}
      totalPages={executions.data.totalPages}
      page={executions.data.page}
      onPageChange={(page) => setParams({ ...params, page })}
    />
  );
};

export const ExecutionsContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <EntityContainer
      header={<ExecutionsHeader />}
      pagination={<ExecutionsPagination />}
    >
      {children}
    </EntityContainer>
  );
};

export const ExecutionsLoading = () => {
  return <LoadingView message="Loading VU execution log..." />;
};

export const ExecutionsError = () => {
  return <ErrorView message="Error loading execution log" />;
};

export const ExecutionsEmpty = () => {
  return (
    <EmptyView message="No signals recorded yet. Open a workflow deck and click Fire Signal to log your first run." />
  );
};

const formatStatus = (status: ExecutionStatus) => {
  return status.charAt(0) + status.slice(1).toLowerCase();
};

/**
 * Analog 4-bar VU meter visualising run state & relative duration.
 */
function VuMeter({
  status,
  durationMs,
}: {
  status: ExecutionStatus;
  durationMs: number | null;
}) {
  const clamped = durationMs
    ? Math.min(100, Math.max(20, Math.round(durationMs / 35)))
    : 55;
  const heights =
    status === ExecutionStatus.FAILED
      ? [28, 86, 26, 16]
      : status === ExecutionStatus.RUNNING
        ? [35, 65, 82, 48]
        : [26, Math.round(clamped * 0.7), clamped, Math.round(clamped * 0.55)];

  const bars = [
    { id: "vu-1", height: heights[0] },
    { id: "vu-2", height: heights[1] },
    { id: "vu-3", height: heights[2] },
    { id: "vu-4", height: heights[3] },
  ];

  return (
    <div
      aria-hidden="true"
      className="flex h-11 w-[62px] shrink-0 items-end gap-1 rounded border border-border bg-background p-1.5"
    >
      {bars.map((bar, idx) => (
        <span
          key={bar.id}
          style={{ height: `${Math.max(14, Math.min(100, bar.height))}%` }}
          className={cn(
            "flex-1 rounded-[2px]",
            status === ExecutionStatus.FAILED
              ? idx >= 2
                ? "bg-[var(--console-coral-text)]"
                : "bg-primary"
              : status === ExecutionStatus.RUNNING
                ? idx % 2 === 0
                  ? "bg-primary animate-pulse"
                  : "bg-[var(--cat-local-ai)] animate-pulse"
                : idx === 0 || idx === 2
                  ? "bg-primary"
                  : "bg-[var(--cat-local-ai)]",
          )}
        />
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: ExecutionStatus }) {
  return (
    <span
      className={cn(
        "rounded px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider",
        status === ExecutionStatus.SUCCESS &&
          "bg-[var(--cat-local-ai)]/15 text-[var(--cat-local-ai)]",
        status === ExecutionStatus.RUNNING && "bg-primary/15 text-primary",
        status === ExecutionStatus.FAILED &&
          "bg-destructive/15 text-[var(--console-coral-text)]",
      )}
    >
      {formatStatus(status)}
    </span>
  );
}

export const ExecutionItem = ({
  data,
}: {
  data: Execution & {
    workflow: {
      id: string;
      name: string;
    };
  };
}) => {
  const durationMs = data.completedAt
    ? new Date(data.completedAt).getTime() - new Date(data.startedAt).getTime()
    : null;

  const formattedDuration =
    durationMs === null
      ? null
      : durationMs < 1000
        ? `${durationMs}ms`
        : `${(durationMs / 1000).toFixed(2)}s`;

  const subtitle = (
    <>
      Started {formatDistanceToNow(data.startedAt, { addSuffix: true })}
      {formattedDuration !== null && (
        <>
          {" "}
          &bull; Duration{" "}
          <span className="tabular-nums text-foreground">
            {formattedDuration}
          </span>
        </>
      )}
    </>
  );

  return (
    <EntityItem
      href={`/executions/${data.id}`}
      title={data.workflow.name}
      subtitle={subtitle}
      image={<VuMeter status={data.status} durationMs={durationMs} />}
      actions={<StatusBadge status={data.status} />}
    />
  );
};
