import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { NonRetriableError } from "inngest";
import {
  DEFAULT_LOCAL_AI_MODEL,
  DEFAULT_LOCAL_AI_URL,
} from "@/config/ai-models";
import type { NodeExecutor } from "@/features/executions/types";
import { CredentialType } from "@/generated/prisma";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { assertLoopbackUrl } from "@/lib/ssrf";
import { assertSafeVariableName, renderTemplate } from "@/lib/template";

type LocalAiData = {
  variableName?: string;
  credentialId?: string;
  baseUrl?: string;
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

/**
 * Executes private Local Mac AI models via Ollama (127.0.0.1:11434/v1) or
 * LM Studio / MLX (127.0.0.1:1234/v1), strictly enforcing loopback-only URLs.
 */
export const localAiExecutor: NodeExecutor<LocalAiData> = async ({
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
      "Local Mac AI node",
    );

    if (!data.userPrompt?.trim()) {
      throw new NonRetriableError("Local Mac AI node: User prompt is missing");
    }

    let rawBaseUrl = data.baseUrl?.trim() || DEFAULT_LOCAL_AI_URL;

    if (data.credentialId) {
      const credential = await step.run(
        `get-local-ai-credential-${nodeId}`,
        () => {
          return prisma.credential.findFirst({
            where: {
              id: data.credentialId,
              userId,
              type: CredentialType.LOCAL_AI,
            },
          });
        },
      );

      if (!credential) {
        throw new NonRetriableError("Local Mac AI node: Credential not found");
      }

      rawBaseUrl = decrypt(credential.value);
    }

    let safeLoopback: URL;
    try {
      safeLoopback = assertLoopbackUrl(rawBaseUrl);
    } catch (error) {
      throw new NonRetriableError(
        `Local Mac AI node blocked: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    // Ensure OpenAI-compatible /v1 path suffix for Ollama / LM Studio servers
    const normalizedBaseUrl = safeLoopback.pathname.endsWith("/v1")
      ? safeLoopback.toString()
      : `${safeLoopback.toString().replace(/\/+$/, "")}/v1`;

    const modelId = data.model?.trim() || DEFAULT_LOCAL_AI_MODEL;
    const systemPrompt = data.systemPrompt
      ? renderTemplate(data.systemPrompt, context, "system prompt")
      : "You are a helpful local assistant.";
    const userPrompt = renderTemplate(data.userPrompt, context, "user prompt");

    const localProvider = createOpenAI({
      baseURL: normalizedBaseUrl,
      apiKey: "local-relay-key",
    });

    const result = await step.ai.wrap(
      `local-ai-generate-text-${nodeId}`,
      generateText,
      {
        model: localProvider.chat(modelId),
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
        local: true,
      },
    };
  } catch (error) {
    await publishStatus(nodeId, "error");
    throw error;
  }
};
