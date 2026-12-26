import { NonRetriableError } from "inngest";
import ky from "ky";
import type { NodeExecutor } from "@/features/executions/types";
import { assertSafeExternalUrl } from "@/lib/ssrf";
import { assertSafeVariableName, renderTemplate } from "@/lib/template";

type SlackData = {
  variableName?: string;
  webhookUrl?: string;
  content?: string;
};

export const slackExecutor: NodeExecutor<SlackData> = async ({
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
      "Slack node",
    );

    if (!data.webhookUrl?.trim()) {
      throw new NonRetriableError("Slack node: Webhook URL is required");
    }

    if (!data.content?.trim()) {
      throw new NonRetriableError("Slack node: Message content is required");
    }

    let safeWebhook: URL;
    try {
      safeWebhook = await assertSafeExternalUrl(data.webhookUrl, {
        allowedHostnames: ["hooks.slack.com"],
      });
    } catch (error) {
      throw new NonRetriableError(
        `Slack node blocked: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const content = renderTemplate(data.content, context, "Slack content");

    const result = await step.run(`slack-webhook-${nodeId}`, async () => {
      await ky.post(safeWebhook.toString(), {
        timeout: 15_000,
        json: {
          // Standard Slack Incoming Webhooks expect `text` (and Workflow Builder triggers can read `content`)
          text: content,
          content,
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
