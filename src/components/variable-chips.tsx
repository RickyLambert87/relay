"use client";

import { useReactFlow } from "@xyflow/react";
import { useMemo } from "react";
import { NodeType } from "@/generated/prisma";

interface VariableChipsProps {
  currentNodeId?: string;
  onInsert: (token: string) => void;
}

export function VariableChips({ currentNodeId, onInsert }: VariableChipsProps) {
  const { getNodes } = useReactFlow();

  const suggestions = useMemo(() => {
    const tokens: string[] = [];
    const nodes = getNodes();

    for (const node of nodes) {
      if (node.id === currentNodeId) continue;
      const data = (node.data || {}) as Record<string, unknown>;
      const varName =
        typeof data.variableName === "string" ? data.variableName.trim() : "";

      switch (node.type) {
        case NodeType.GOOGLE_FORM_TRIGGER:
          tokens.push(
            "{{googleForm.respondentEmail}}",
            "{{json googleForm.responses}}",
          );
          break;
        case NodeType.STRIPE_TRIGGER:
          tokens.push(
            "{{stripe.eventType}}",
            "{{stripe.amount}}",
            "{{stripe.currency}}",
          );
          break;
        case NodeType.HTTP_REQUEST:
          if (varName) {
            tokens.push(`{{json ${varName}.httpResponse.data}}`);
          }
          break;
        case NodeType.LOCAL_AI:
        case NodeType.OPENAI:
        case NodeType.ANTHROPIC:
        case NodeType.GEMINI:
          if (varName) {
            tokens.push(`{{${varName}.text}}`);
          }
          break;
        case NodeType.DISCORD:
        case NodeType.SLACK:
          if (varName) {
            tokens.push(`{{${varName}.messageContent}}`);
          }
          break;
      }
    }

    return Array.from(new Set(tokens));
  }, [getNodes, currentNodeId]);

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {suggestions.map((token) => (
        <button
          key={token}
          type="button"
          onClick={() => onInsert(token)}
          className="rounded border border-[var(--console-umber)] bg-card px-2 py-1 font-mono text-[10.5px] text-primary transition-colors hover:border-primary hover:bg-primary/15"
        >
          {token}
        </button>
      ))}
    </div>
  );
}
