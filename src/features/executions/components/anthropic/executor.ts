import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { NonRetriableError } from "inngest";
import { DEFAULT_ANTHROPIC_MODEL } from "@/config/ai-models";
import type { NodeExecutor } from "@/features/executions/types";
import { CredentialType } from "@/generated/prisma";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { assertSafeVariableName, renderTemplate } from "@/lib/template";

type AnthropicData = {
  variableName?: string;
  credentialId?: string;
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

export const anthropicExecutor: NodeExecutor<AnthropicData> = async ({
  data,
  nodeId,
  userId,
  context,
  step,
  publishStatus,
}) => {
  await publishStatus(nodeId, "loading");

  try {
    const variableName = assertSafeVariableName(
      data.variableName,
      "Anthropic node",
    );

    if (!data.credentialId) {
      throw new NonRetriableError("Anthropic node: Credential is required");
    }

    if (!data.userPrompt?.trim()) {
      throw new NonRetriableError("Anthropic node: User prompt is missing");
    }

    const systemPrompt = data.systemPrompt
      ? renderTemplate(data.systemPrompt, context, "system prompt")
      : "You are a helpful assistant.";
    const userPrompt = renderTemplate(data.userPrompt, context, "user prompt");
    const modelId = data.model?.trim() || DEFAULT_ANTHROPIC_MODEL;

    const credential = await step.run(
      `get-anthropic-credential-${nodeId}`,
      () => {
        return prisma.credential.findFirst({
          where: {
            id: data.credentialId,
            userId,
            type: CredentialType.ANTHROPIC,
          },
        });
      },
    );

    if (!credential) {
      throw new NonRetriableError("Anthropic node: Credential not found");
    }

    const anthropic = createAnthropic({
      apiKey: decrypt(credential.value),
    });

    const result = await step.ai.wrap(
      `anthropic-generate-text-${nodeId}`,
      generateText,
      {
        model: anthropic(modelId),
        system: systemPrompt,
        prompt: userPrompt,
      },
    );

    const text = result.text ?? "";

    await publishStatus(nodeId, "success");

    return {
      ...context,
      [variableName]: {
        text,
        model: modelId,
      },
    };
  } catch (error) {
    await publishStatus(nodeId, "error");
    throw error;
  }
};
