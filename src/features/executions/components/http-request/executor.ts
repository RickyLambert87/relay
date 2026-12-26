import { NonRetriableError } from "inngest";
import ky, { type Options as KyOptions } from "ky";
import type { NodeExecutor } from "@/features/executions/types";
import { assertSafeExternalUrl } from "@/lib/ssrf";
import { assertSafeVariableName, renderTemplate } from "@/lib/template";

type HttpRequestData = {
  variableName?: string;
  endpoint?: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: string;
  body?: string;
};

export const httpRequestExecutor: NodeExecutor<HttpRequestData> = async ({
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
      "HTTP Request node",
    );

    if (!data.endpoint?.trim()) {
      throw new NonRetriableError("HTTP Request node: No endpoint configured");
    }

    if (!data.method) {
      throw new NonRetriableError("HTTP Request node: Method not configured");
    }

    const endpoint = renderTemplate(data.endpoint, context, "endpoint URL");
    let safeUrl: URL;
    try {
      safeUrl = await assertSafeExternalUrl(endpoint);
    } catch (error) {
      throw new NonRetriableError(
        `HTTP Request node blocked: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const method = data.method;
    const customHeaders: Record<string, string> = {};

    if (data.headers?.trim()) {
      const renderedHeaders = renderTemplate(
        data.headers,
        context,
        "headers JSON",
      );
      try {
        const parsed = JSON.parse(renderedHeaders) as Record<string, unknown>;
        for (const [k, v] of Object.entries(parsed)) {
          customHeaders[k] = String(v);
        }
      } catch {
        throw new NonRetriableError(
          "HTTP Request node: Headers must be valid JSON",
        );
      }
    }

    let resolvedBody: string | undefined;
    if (["POST", "PUT", "PATCH"].includes(method)) {
      const rendered = renderTemplate(
        data.body || "{}",
        context,
        "request body",
      );
      try {
        JSON.parse(rendered);
      } catch {
        throw new NonRetriableError(
          "HTTP Request node: Request body must resolve to valid JSON",
        );
      }
      resolvedBody = rendered;
    }

    const result = await step.run(`http-request-${nodeId}`, async () => {
      const options: KyOptions = {
        method,
        timeout: 30_000,
        headers: {
          ...(resolvedBody ? { "Content-Type": "application/json" } : {}),
          ...customHeaders,
        },
        ...(resolvedBody ? { body: resolvedBody } : {}),
      };

      const response = await ky(safeUrl.toString(), options);
      const contentType = response.headers.get("content-type");
      const responseData = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();

      return {
        ...context,
        [variableName]: {
          httpResponse: {
            status: response.status,
            statusText: response.statusText,
            data: responseData,
          },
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
