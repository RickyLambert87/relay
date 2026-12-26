import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";

const handlebars = Handlebars.create();

handlebars.registerHelper("json", (context: unknown) => {
  const jsonString = JSON.stringify(context ?? null, null, 2);
  return new handlebars.SafeString(jsonString);
});

const FORBIDDEN_VARIABLE_NAMES = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

export function assertSafeVariableName(
  variableName: string | undefined,
  nodeLabel: string,
): string {
  if (!variableName || !variableName.trim()) {
    throw new NonRetriableError(`${nodeLabel}: Variable name is required`);
  }
  const trimmed = variableName.trim();
  if (
    FORBIDDEN_VARIABLE_NAMES.has(trimmed) ||
    !/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(trimmed)
  ) {
    throw new NonRetriableError(
      `${nodeLabel}: Invalid variable name "${trimmed}"`,
    );
  }
  return trimmed;
}

/**
 * Renders a Handlebars template without HTML-escaping quotes or ampersands so
 * URLs, JSON payloads, and AI prompts remain intact.
 */
export function renderTemplate(
  template: string,
  context: Record<string, unknown>,
  fieldLabel = "template",
): string {
  try {
    const compiled = handlebars.compile(template, { noEscape: true });
    return compiled(context);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new NonRetriableError(`Invalid ${fieldLabel} syntax: ${message}`);
  }
}
