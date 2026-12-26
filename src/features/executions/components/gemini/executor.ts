import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { NonRetriableError } from "inngest";
import { DEFAULT_GEMINI_MODEL } from "@/config/ai-models";
import type { NodeExecutor } from "@/features/executions/types";
import { CredentialType } from "@/generated/prisma";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { assertSafeVariableName, renderTemplate } from "@/lib/template";

type GeminiData = {
  variableName?: string;
  credentialId?: string;
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

export const geminiExecutor: NodeExecutor<GeminiData> = async ({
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
      "Gemini node",
    );

    if (!data.credentialId) {
      throw new NonRetriableError("Gemini node: Credential is required");
    }

    if (!data.userPrompt?.trim()) {
      throw new NonRetriableError("Gemini node: User prompt is missing");
    }

    const systemPrompt = data.systemPrompt
      ? renderTemplate(data.systemPrompt, context, "system prompt")
      : "You are a helpful assistant.";
    const userPrompt = renderTemplate(data.userPrompt, context, "user prompt");
    const modelId = data.model?.trim() || DEFAULT_GEMINI_MODEL;

    const credential = await step.run(`get-gemini-credential-${nodeId}`, () => {
      return prisma.credential.findFirst({
        where: {
          id: data.credentialId,
          userId,
          type: CredentialType.GEMINI,
        },
      });
    });

    if (!credential) {
      throw new NonRetriableError("Gemini node: Credential not found");
    }

    const google = createGoogleGenerativeAI({
      apiKey: decrypt(credential.value),
    });

    const result = await step.ai.wrap(
      `gemini-generate-text-${nodeId}`,
      generateText,
      {
        model: google(modelId),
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
