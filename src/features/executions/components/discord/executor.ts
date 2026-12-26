import { NonRetriableError } from "inngest";
import ky from "ky";
import type { NodeExecutor } from "@/features/executions/types";
import { assertSafeExternalUrl } from "@/lib/ssrf";
import { assertSafeVariableName, renderTemplate } from "@/lib/template";

type DiscordData = {
  variableName?: string;
  webhookUrl?: string;
  content?: string;
  username?: string;
};

export const discordExecutor: NodeExecutor<DiscordData> = async ({
  data,
  nodeId,
  context,
  step,
  publishStatus,
}) => {
  await publishStatus(nodeId, "loading");

  try {
    const variableName = assertSafeVariableName(
      data.variableName,
      "Discord node",
    );

    if (!data.webhookUrl?.trim()) {
      throw new NonRetriableError("Discord node: Webhook URL is required");
    }

    if (!data.content?.trim()) {
      throw new NonRetriableError("Discord node: Message content is required");
    }

    let safeWebhook: URL;
    try {
      safeWebhook = await assertSafeExternalUrl(data.webhookUrl, {
        allowedHostnames: ["discord.com", "discordapp.com"],
        requiredPathPrefix: "/api/webhooks/",
      });
    } catch (error) {
      throw new NonRetriableError(
        `Discord node blocked: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const content = renderTemplate(
      data.content,
      context,
      "Discord content",
    ).slice(0, 2000);
    const username = data.username
      ? renderTemplate(data.username, context, "Discord username")
      : undefined;

    const result = await step.run(`discord-webhook-${nodeId}`, async () => {
      await ky.post(safeWebhook.toString(), {
        timeout: 15_000,
        json: {
          content,
          username,
        },
      });

      return {
        ...context,
        [variableName]: {
          messageContent: content,
          text: content,
        },
      };
    });

    await publishStatus(nodeId, "success");
    return result;
  } catch (error) {
    await publishStatus(nodeId, "error");
    throw error;
  }
};
