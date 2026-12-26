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
import { generateGoogleFormScript } from "./utils";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GoogleFormTriggerDialog = ({ open, onOpenChange }: Props) => {
  const params = useParams();
  const workflowId = params.workflowId as string;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000";
  const webhookUrl = `${baseUrl}/api/webhooks/google-form?workflowId=${workflowId}`;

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
          <DialogTitle>Google Form Trigger Configuration</DialogTitle>
          <DialogDescription>
            Use this webhook URL and your{" "}
            <code className="font-mono">GOOGLE_FORM_WEBHOOK_SECRET</code> header
            in Google Apps Script to trigger this workflow securely.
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
              <li>
                Set{" "}
                <code className="font-mono">GOOGLE_FORM_WEBHOOK_SECRET</code> in
                your Relay <code className="font-mono">.env</code>
              </li>
              <li>Open your Google Form → three-dots menu → Script editor</li>
              <li>Copy and paste the script below</li>
              <li>
                Replace <code className="font-mono">WEBHOOK_SECRET</code> with
                your matching secret token
              </li>
              <li>Save and add an On Form Submit trigger</li>
            </ol>
          </div>

          <div className="space-y-3 rounded-lg bg-muted p-4">
            <h4 className="text-sm font-medium">Google Apps Script:</h4>
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                const script = generateGoogleFormScript(webhookUrl);
                try {
                  await navigator.clipboard.writeText(script);
                  toast.success("Script copied to clipboard");
                } catch {
                  toast.error("Failed to copy script to clipboard");
                }
              }}
            >
              <CopyIcon className="mr-2 size-4" />
              Copy Google Apps Script
            </Button>
            <p className="text-xs text-muted-foreground">
              Includes your webhook URL and sends the{" "}
              <code className="font-mono">x-relay-secret</code> header.
            </p>
          </div>

          <div className="space-y-2 rounded-lg bg-muted p-4">
            <h4 className="text-sm font-medium">Available Variables</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {"{{googleForm.respondentEmail}}"}
                </code>{" "}
                — Respondent&apos;s email
              </li>
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {'{{lookup googleForm.responses "Question Name"}}'}
                </code>{" "}
                — Specific answer by question title
              </li>
              <li>
                <code className="rounded bg-background px-1 py-0.5 font-mono text-xs">
                  {"{{json googleForm.responses}}"}
                </code>{" "}
                — All responses as JSON
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
