"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CpuIcon, ShieldCheckIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { CredentialType } from "@/generated/prisma";
import { useUpgradeModal } from "@/hooks/use-upgrade-modal";
import {
  useCreateCredential,
  useSuspenseCredential,
  useUpdateCredential,
} from "../hooks/use-credentials";

const credentialTypeOptions = [
  {
    value: CredentialType.LOCAL_AI,
    label: "Local Mac AI (Ollama / LM Studio)",
    logo: null,
  },
  {
    value: CredentialType.OPENAI,
    label: "OpenAI",
    logo: "/logos/openai.svg",
  },
  {
    value: CredentialType.ANTHROPIC,
    label: "Anthropic",
    logo: "/logos/anthropic.svg",
  },
  {
    value: CredentialType.GEMINI,
    label: "Gemini",
    logo: "/logos/gemini.svg",
  },
];

interface CredentialFormProps {
  initialData?: {
    id?: string;
    name: string;
    type: CredentialType;
  };
}

export const CredentialForm = ({ initialData }: CredentialFormProps) => {
  const router = useRouter();
  const createCredential = useCreateCredential();
  const updateCredential = useUpdateCredential();
  const { handleError, modal } = useUpgradeModal();

  const isEdit = Boolean(initialData?.id);

  const formSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(120),
    type: z.nativeEnum(CredentialType),
    value: isEdit
      ? z.string().trim().optional()
      : z.string().trim().min(1, "API key or loopback URL is required"),
  });

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || "",
      type: initialData?.type || CredentialType.LOCAL_AI,
      value: "",
    },
  });

  const watchType = form.watch("type");
  const isLocalAi = watchType === CredentialType.LOCAL_AI;

  const onSubmit = async (values: FormValues) => {
    try {
      if (isEdit && initialData?.id) {
        await updateCredential.mutateAsync({
          id: initialData.id,
          name: values.name,
          type: values.type,
          value: values.value || undefined,
        });
        router.push("/credentials");
      } else {
        await createCredential.mutateAsync({
          name: values.name,
          type: values.type,
          value: values.value || "",
        });
        router.push("/credentials");
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <>
      {modal}
      <Card className="border-border bg-[var(--console-walnut)] shadow-none">
        <CardHeader>
          <CardTitle>{isEdit ? "Edit Credential" : "Add Credential"}</CardTitle>
          <CardDescription>
            {isEdit
              ? "Update your credential label or rotate its secret. Secrets are write-only and never returned to your browser."
              : "Store an encrypted API key or private Local Mac AI loopback URL."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-start gap-2.5 rounded-md border border-[var(--cat-local-ai)]/30 bg-[var(--cat-local-ai)]/10 p-3 text-xs text-foreground">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-[var(--cat-local-ai)]" />
            <p>
              <strong>Write-only encryption:</strong> Values are AES-256
              encrypted on the server. When editing, leave the secret field
              blank to keep your existing encrypted key untouched.
            </p>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={
                          isLocalAi
                            ? "Local Ollama (Mac)"
                            : "Production API key"
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Provider</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {credentialTypeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-2">
                              {option.logo ? (
                                <Image
                                  src={option.logo}
                                  alt={option.label}
                                  width={16}
                                  height={16}
                                />
                              ) : (
                                <CpuIcon className="size-4 text-[var(--cat-local-ai)]" />
                              )}
                              {option.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {isLocalAi ? "Loopback Base URL" : "API Key"}
                      {isEdit
                        ? " (Optional — leave blank to keep current)"
                        : ""}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type={isLocalAi ? "url" : "password"}
                        className="font-mono text-sm"
                        placeholder={
                          isLocalAi
                            ? "http://127.0.0.1:11434/v1"
                            : isEdit
                              ? "Enter a new key only if rotating..."
                              : "sk-..."
                        }
                        {...field}
                      />
                    </FormControl>
                    {isLocalAi && (
                      <FormDescription>
                        Strictly restricted to loopback ({" "}
                        <code className="font-mono">127.0.0.1</code> or{" "}
                        <code className="font-mono">localhost</code>).
                      </FormDescription>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={
                    createCredential.isPending || updateCredential.isPending
                  }
                >
                  {isEdit ? "Update" : "Encrypt & Save"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/credentials" prefetch>
                    Cancel
                  </Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  );
};

export const CredentialView = ({ credentialId }: { credentialId: string }) => {
  const { data: credential } = useSuspenseCredential(credentialId);

  return <CredentialForm initialData={credential} />;
};
