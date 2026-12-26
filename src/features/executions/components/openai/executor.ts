import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { NonRetriableError } from "inngest";
import { DEFAULT_OPENAI_MODEL } from "@/config/ai-models";
import type { NodeExecutor } from "@/features/executions/types";
import { CredentialType } from "@/generated/prisma";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { assertSafeVariableName, renderTemplate } from "@/lib/template";

type OpenAiData = {
  variableName?: string;
  credentialId?: string;
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

export const openAiExecutor: NodeExecutor<OpenAiData> = async ({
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
      "OpenAI node",
    );

    if (!data.credentialId) {
      throw new NonRetriableError("OpenAI node: Credential is required");
    }

    if (!data.userPrompt?.trim()) {
      throw new NonRetriableError("OpenAI node: User prompt is missing");
    }

    const systemPrompt = data.systemPrompt
      ? renderTemplate(data.systemPrompt, context, "system prompt")
      : "You are a helpful assistant.";
    const userPrompt = renderTemplate(data.userPrompt, context, "user prompt");
    const modelId = data.model?.trim() || DEFAULT_OPENAI_MODEL;

    const credential = await step.run(`get-openai-credential-${nodeId}`, () => {
      return prisma.credential.findFirst({
        where: {
          id: data.credentialId,
          userId,
          type: CredentialType.OPENAI,
        },
      });
    });

    if (!credential) {
      throw new NonRetriableError("OpenAI node: Credential not found");
    }

    const openai = createOpenAI({
      apiKey: decrypt(credential.value),
    });

    const result = await step.ai.wrap(
      `openai-generate-text-${nodeId}`,
      generateText,
      {
        model: openai(modelId),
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
