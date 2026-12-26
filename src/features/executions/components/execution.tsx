"use client";

import { formatDistanceToNow } from "date-fns";
import {
  CheckCircle2Icon,
  ClockIcon,
  Loader2Icon,
  XCircleIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useSuspenseExecution } from "@/features/executions/hooks/use-executions";
import { ExecutionStatus } from "@/generated/prisma";

const getStatusIcon = (status: ExecutionStatus) => {
  switch (status) {
    case ExecutionStatus.SUCCESS:
      return <CheckCircle2Icon className="size-5 text-[var(--cat-local-ai)]" />;
    case ExecutionStatus.FAILED:
      return (
        <XCircleIcon className="size-5 text-[var(--console-coral-text)]" />
      );
    case ExecutionStatus.RUNNING:
      return <Loader2Icon className="size-5 animate-spin text-primary" />;
    default:
      return <ClockIcon className="size-5 text-muted-foreground" />;
  }
};

const formatStatus = (status: ExecutionStatus) => {
  return status.charAt(0) + status.slice(1).toLowerCase();
};

export const ExecutionView = ({ executionId }: { executionId: string }) => {
  const { data: execution } = useSuspenseExecution(executionId);
  const [showStackTrace, setShowStackTrace] = useState(false);

  const durationMs = execution.completedAt
    ? new Date(execution.completedAt).getTime() -
      new Date(execution.startedAt).getTime()
    : null;

  const formattedDuration =
    durationMs === null
      ? null
      : durationMs < 1000
        ? `${durationMs}ms`
        : `${(durationMs / 1000).toFixed(2)}s`;

  return (
    <Card className="border-border bg-[var(--console-walnut)] shadow-none">
      <CardHeader className="border-b border-border">
        <div className="flex items-center gap-3">
          {getStatusIcon(execution.status)}
          <div>
            <CardTitle className="font-display text-xl">
              {formatStatus(execution.status)}
            </CardTitle>
            <CardDescription className="font-mono text-xs">
              Signal trace for {execution.workflow.name}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              Channel Deck
            </p>
            <Link
              prefetch
              className="font-display text-sm font-bold text-primary hover:underline"
              href={`/workflows/${execution.workflowId}`}
            >
              {execution.workflow.name}
            </Link>
          </div>

          <div>
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </p>
            <p className="text-sm">{formatStatus(execution.status)}</p>
          </div>

          <div>
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              Started
            </p>
            <p className="text-sm">
              {formatDistanceToNow(execution.startedAt, { addSuffix: true })}
            </p>
          </div>

          {execution.completedAt ? (
            <div>
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                Completed
              </p>
              <p className="text-sm">
                {formatDistanceToNow(execution.completedAt, {
                  addSuffix: true,
                })}
              </p>
            </div>
          ) : null}

          {formattedDuration !== null ? (
            <div>
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                Duration
              </p>
              <p className="font-mono text-sm tabular-nums text-[var(--cat-local-ai)]">
                {formattedDuration}
              </p>
            </div>
          ) : null}

          <div>
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              Event ID
            </p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {execution.inngestEventId}
            </p>
          </div>
        </div>

        {execution.error && (
          <div className="mt-6 space-y-3 rounded-md border-l-[3px] border-l-[var(--console-coral-text)] bg-destructive/15 p-4">
            <div>
              <p className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--console-coral-text)]">
                Fault Trace
              </p>
              <p className="font-mono text-xs text-foreground">
                {execution.error}
              </p>
            </div>

            {execution.errorStack && (
              <Collapsible
                open={showStackTrace}
                onOpenChange={setShowStackTrace}
              >
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[var(--console-coral-text)]"
                  >
                    {showStackTrace ? "Hide stack trace" : "Show stack trace"}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <pre className="mt-2 overflow-auto rounded-md bg-background p-3 font-mono text-xs text-foreground">
                    {execution.errorStack}
                  </pre>
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
        )}

        {execution.output && (
          <div className="mt-6 rounded-md border border-border bg-background p-4">
            <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
              Output Bus Payload
            </p>
            <pre className="overflow-auto font-mono text-xs text-foreground">
              {JSON.stringify(execution.output, null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
