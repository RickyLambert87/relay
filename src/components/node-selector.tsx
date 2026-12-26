"use client";

import { createId } from "@paralleldrive/cuid2";
import { useReactFlow } from "@xyflow/react";
import { CpuIcon, GlobeIcon, MousePointerIcon, SearchIcon } from "lucide-react";
import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NodeType } from "@/generated/prisma";
import { Separator } from "./ui/separator";

export type NodeTypeOption = {
  type: NodeType;
  label: string;
  description: string;
  category: "Triggers" | "Local Mac AI" | "Cloud AI" | "Actions";
  accentVar: string;
  icon: React.ComponentType<{ className?: string }> | string;
};

const ALL_NODES: NodeTypeOption[] = [
  {
    type: NodeType.MANUAL_TRIGGER,
    label: "Manual Trigger",
    description: "Fire the workflow on demand from the broadcast desk",
    category: "Triggers",
    accentVar: "var(--cat-trigger)",
    icon: MousePointerIcon,
  },
  {
    type: NodeType.GOOGLE_FORM_TRIGGER,
    label: "Google Form",
    description: "Starts on a verified Google Form submission webhook",
    category: "Triggers",
    accentVar: "var(--cat-trigger)",
    icon: "/logos/googleform.svg",
  },
  {
    type: NodeType.STRIPE_TRIGGER,
    label: "Stripe Event",
    description: "Starts on an HMAC-verified Stripe payment webhook",
    category: "Triggers",
    accentVar: "var(--cat-trigger)",
    icon: "/logos/stripe.svg",
  },
  {
    type: NodeType.LOCAL_AI,
    label: "Local Mac AI (Ollama / LM Studio)",
    description: "Private zero-cost inference on 127.0.0.1 (MLX / GGUF)",
    category: "Local Mac AI",
    accentVar: "var(--cat-local-ai)",
    icon: CpuIcon,
  },
  {
    type: NodeType.GEMINI,
    label: "Google Gemini",
    description: "Gemini 2.5 Flash / Pro text generation via vault key",
    category: "Cloud AI",
    accentVar: "var(--cat-cloud-ai)",
    icon: "/logos/gemini.svg",
  },
  {
    type: NodeType.OPENAI,
    label: "OpenAI",
    description: "GPT-4o / o3-mini text generation via vault key",
    category: "Cloud AI",
    accentVar: "var(--cat-cloud-ai)",
    icon: "/logos/openai.svg",
  },
  {
    type: NodeType.ANTHROPIC,
    label: "Anthropic Claude",
    description: "Claude Sonnet / Haiku text generation via vault key",
    category: "Cloud AI",
    accentVar: "var(--cat-cloud-ai)",
    icon: "/logos/anthropic.svg",
  },
  {
    type: NodeType.HTTP_REQUEST,
    label: "HTTP Request",
    description: "Call external HTTPS APIs with custom headers and SSRF guard",
    category: "Actions",
    accentVar: "var(--cat-action)",
    icon: GlobeIcon,
  },
  {
    type: NodeType.DISCORD,
    label: "Discord",
    description: "Send a formatted alert to a Discord channel webhook",
    category: "Actions",
    accentVar: "var(--cat-action)",
    icon: "/logos/discord.svg",
  },
  {
    type: NodeType.SLACK,
    label: "Slack",
    description: "Post to a Slack Incoming Webhook or Workflow Builder",
    category: "Actions",
    accentVar: "var(--cat-action)",
    icon: "/logos/slack.svg",
  },
];

const CATEGORY_ORDER: NodeTypeOption["category"][] = [
  "Triggers",
  "Local Mac AI",
  "Cloud AI",
  "Actions",
];

interface NodeSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function NodeSelector({
  open,
  onOpenChange,
  children,
}: NodeSelectorProps) {
  const { setNodes, getNodes, screenToFlowPosition } = useReactFlow();
  const [query, setQuery] = useState("");

  const handleNodeSelect = useCallback(
    (selection: NodeTypeOption) => {
      if (selection.type === NodeType.MANUAL_TRIGGER) {
        const nodes = getNodes();
        const hasManualTrigger = nodes.some(
          (node) => node.type === NodeType.MANUAL_TRIGGER,
        );

        if (hasManualTrigger) {
          toast.error("Only one manual trigger is allowed per workflow");
          return;
        }
      }

      setNodes((nodes) => {
        const hasInitialTrigger = nodes.some(
          (node) => node.type === NodeType.INITIAL,
        );

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const flowPosition = screenToFlowPosition({
          x: centerX + (Math.random() - 0.5) * 160,
          y: centerY + (Math.random() - 0.5) * 160,
        });

        const newNode = {
          id: createId(),
          data: {},
          position: flowPosition,
          type: selection.type,
        };

        if (hasInitialTrigger) {
          return [newNode];
        }

        return [...nodes, newNode];
      });

      setQuery("");
      onOpenChange(false);
    },
    [setNodes, getNodes, onOpenChange, screenToFlowPosition],
  );

  const groupedNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORY_ORDER.map((category) => ({
      category,
      items: ALL_NODES.filter(
        (n) =>
          n.category === category &&
          (!q ||
            n.label.toLowerCase().includes(q) ||
            n.description.toLowerCase().includes(q) ||
            n.category.toLowerCase().includes(q)),
      ),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-l border-[var(--console-umber)] bg-[var(--console-walnut)] sm:max-w-md"
      >
        <SheetHeader>
          <SheetTitle className="font-display text-lg">
            Patch Channel
          </SheetTitle>
          <SheetDescription>
            Add a trigger, private Local Mac AI model, cloud model, or outbound
            action to your console deck.
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-2">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search channels (e.g. Ollama, Stripe, Slack)..."
              className="bg-background pl-8"
            />
          </div>
        </div>

        <div className="space-y-4 px-4 pb-6">
          {groupedNodes.map((group, idx) => (
            <div key={group.category} className="space-y-2">
              {idx > 0 && <Separator />}
              <p className="pt-1 font-mono text-[10.5px] font-semibold uppercase tracking-widest text-primary">
                {group.category}
              </p>
              <div className="flex flex-col gap-2">
                {group.items.map((nodeType) => {
                  const Icon = nodeType.icon;

                  return (
                    <button
                      key={nodeType.type}
                      type="button"
                      onClick={() => handleNodeSelect(nodeType)}
                      style={{ borderTopColor: nodeType.accentVar }}
                      className="flex min-h-[56px] w-full items-center gap-3.5 rounded-md border border-[var(--console-umber)] border-t-[3px] bg-card px-3.5 py-3 text-left transition-colors hover:border-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {typeof Icon === "string" ? (
                        <Image
                          src={Icon}
                          alt={nodeType.label}
                          width={20}
                          height={20}
                          className="size-5 shrink-0 rounded-sm object-contain"
                        />
                      ) : (
                        <Icon className="size-5 shrink-0 text-foreground" />
                      )}
                      <div className="flex min-w-0 flex-col">
                        <span className="font-display text-sm font-bold text-foreground">
                          {nodeType.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {nodeType.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {groupedNodes.length === 0 && (
            <p className="py-8 text-center font-mono text-xs text-muted-foreground">
              No matching channels for &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
