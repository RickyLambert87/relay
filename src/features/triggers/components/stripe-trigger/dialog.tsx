"use client";

import { CopyIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const StripeTriggerDialog = ({ open, onOpenChange }: Props) => {
  const params = useParams();
  const workflowId = params.workflowId as string;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000";
  const webhookUrl = `${baseUrl}/api/webhooks/stripe?workflowId=${workflowId}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      toast.success("Webhook URL copied to clipboard");
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Stripe Trigger Configuration</DialogTitle>
          <DialogDescription>
            Relay verifies every incoming Stripe event using HMAC-SHA256 via{" "}
            <code className="font-mono">STRIPE_WEBHOOK_SECRET</code>.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="webhook-url">Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                id="webhook-url"
                value={webhookUrl}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={copyToClipboard}
                aria-label="Copy webhook URL"
              >
                <CopyIcon className="size-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2 rounded-lg bg-muted p-4">
            <h4 className="text-sm font-medium">Setup instructions:</h4>
            <ol className="list-inside list-decimal space-y-1 text-sm text-muted-foreground">
              <li>Open Stripe Dashboard → Developers → Webhooks</li>
              <li>Click &quot;Add endpoint&quot; and paste the URL above</li>
              <li>Select events (e.g. payment_intent.succeeded)</li>
              <li>
                Copy the signing secret (
                <code className="font-mono">whsec_...</code>) into{" "}
                <code className="font-mono">STRIPE_WEBHOOK_SECRET</code> in your{" "}
                <code className="font-mono">.env</code>
              </li>
            </ol>
          </div>

          <div className="space-y-2 rounded-lg bg-muted p-4">
            <h4 className="text-sm font-medium">Available Variables</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {"{{stripe.amount}}"}
                </code>{" "}
                — Payment amount (minor units)
              </li>
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {"{{stripe.currency}}"}
                </code>{" "}
                — Currency code
              </li>
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {"{{stripe.customerId}}"}
                </code>{" "}
                — Customer ID
              </li>
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {"{{stripe.eventType}}"}
                </code>{" "}
                — Event type
              </li>
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {"{{json stripe}}"}
                </code>{" "}
                — Full verified Stripe payload
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
