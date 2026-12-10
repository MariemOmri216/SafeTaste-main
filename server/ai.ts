import OpenAI from "openai";

export class MissingAIConfigurationError extends Error {
  constructor() {
    super("AI is not configured. Set OPENAI_API_KEY to enable AI features.");
    this.name = "MissingAIConfigurationError";
  }
}

let client: OpenAI | undefined;

export function getOpenAIClient(): OpenAI {
  const apiKey =
    process.env.OPENAI_API_KEY ?? process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!apiKey) {
    throw new MissingAIConfigurationError();
  }

  client ??= new OpenAI({
    apiKey,
    baseURL:
      process.env.OPENAI_BASE_URL ??
      process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });
  return client;
}

export function getAIConfigurationError(error: unknown): string | undefined {
  return error instanceof MissingAIConfigurationError ? error.message : undefined;
}
