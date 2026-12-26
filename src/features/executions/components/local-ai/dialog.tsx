"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CpuIcon } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { VariableChips } from "@/components/variable-chips";
import {
  DEFAULT_LOCAL_AI_MODEL,
  DEFAULT_LOCAL_AI_URL,
} from "@/config/ai-models";
import { useCredentialsByType } from "@/features/credentials/hooks/use-credentials";
import { CredentialType } from "@/generated/prisma";

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, {
      message:
        "Variable name must start with a letter or underscore and contain only letters, numbers, and underscores",
    }),
  credentialId: z.string().optional(),
  baseUrl: z
    .string()
    .min(1, "Local loopback URL is required")
    .refine(
      (val) => {
        try {
          const parsed = new URL(val);
          return ["127.0.0.1", "localhost", "::1"].includes(
            parsed.hostname.replace(/^\[|\]$/g, ""),
          );
        } catch {
          return false;
        }
      },
      { message: "Must be a local loopback URL (127.0.0.1 or localhost)" },
    ),
  model: z.string().min(1, "Local model name is required"),
  systemPrompt: z.string().optional(),
  userPrompt: z.string().min(1, "User prompt is required"),
});

export type LocalAiFormValues = z.infer<typeof formSchema>;

interface Props {
  nodeId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: LocalAiFormValues) => void;
  defaultValues?: Partial<LocalAiFormValues>;
}

const PRESET_ENDPOINTS = [
  { label: "Ollama (11434)", url: "http://127.0.0.1:11434/v1" },
  { label: "LM Studio / MLX (1234)", url: "http://127.0.0.1:1234/v1" },
];

export const LocalAiDialog = ({
  nodeId,
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
}: Props) => {
  const { data: credentials, isLoading: isLoadingCredentials } =
    useCredentialsByType(CredentialType.LOCAL_AI);

  const form = useForm<LocalAiFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues?.variableName || "",
      credentialId: defaultValues?.credentialId || "",
      baseUrl: defaultValues?.baseUrl || DEFAULT_LOCAL_AI_URL,
      model: defaultValues?.model || DEFAULT_LOCAL_AI_MODEL,
      systemPrompt: defaultValues?.systemPrompt || "",
      userPrompt: defaultValues?.userPrompt || "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues?.variableName || "",
        credentialId: defaultValues?.credentialId || "",
        baseUrl: defaultValues?.baseUrl || DEFAULT_LOCAL_AI_URL,
        model: defaultValues?.model || DEFAULT_LOCAL_AI_MODEL,
        systemPrompt: defaultValues?.systemPrompt || "",
        userPrompt: defaultValues?.userPrompt || "",
      });
    }
  }, [open, defaultValues, form]);

  const watchVariableName = form.watch("variableName") || "localAi";

  const handleSubmit = (values: LocalAiFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CpuIcon className="size-4 text-[var(--cat-local-ai)]" />
            Local Mac AI Configuration
          </DialogTitle>
          <DialogDescription>
            Run private, zero-cost models locally via Ollama or LM Studio on{" "}
            <code className="font-mono">127.0.0.1</code>.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="mt-2 space-y-5"
          >
            <FormField
              control={form.control}
              name="variableName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Variable Name</FormLabel>
                  <FormControl>
                    <Input placeholder="triage" {...field} />
                  </FormControl>
                  <FormDescription>
                    Reference downstream as{" "}
                    <code className="font-mono">{`{{${watchVariableName}.text}}`}</code>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="baseUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Local Loopback Endpoint</FormLabel>
                  <FormControl>
                    <Input
                      className="font-mono text-sm"
                      placeholder="http://127.0.0.1:11434/v1"
                      {...field}
                    />
                  </FormControl>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {PRESET_ENDPOINTS.map((preset) => (
                      <Button
                        key={preset.url}
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => field.onChange(preset.url)}
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {credentials && credentials.length > 0 && (
              <FormField
                control={form.control}
                name="credentialId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Saved Local Endpoint (Optional)</FormLabel>
                    <Select
                      onValueChange={(val) =>
                        field.onChange(val === "__direct__" ? "" : val)
                      }
                      value={field.value || "__direct__"}
                      disabled={isLoadingCredentials}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Use URL above" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="__direct__">
                          Use loopback URL above
                        </SelectItem>
                        {credentials.map((credential) => (
                          <SelectItem key={credential.id} value={credential.id}>
                            {credential.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="model"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Local Model ID</FormLabel>
                  <FormControl>
                    <Input
                      className="font-mono text-sm"
                      placeholder="qwen2.5:14b-instruct"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Exact model name loaded in Ollama (e.g.{" "}
                    <code className="font-mono">llama3.2:latest</code>) or LM
                    Studio.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="systemPrompt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>System Prompt (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="You are a concise assistant."
                      className="min-h-[72px] font-mono text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="userPrompt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>User Prompt</FormLabel>
                  <VariableChips
                    currentNodeId={nodeId}
                    onInsert={(token) =>
                      field.onChange(`${field.value || ""}${token}`)
                    }
                  />
                  <FormControl>
                    <Textarea
                      placeholder="Summarise this payload: {{json googleForm.responses}}"
                      className="min-h-[110px] font-mono text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
