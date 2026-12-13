import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

export const MODEL = "claude-opus-5-5";

let client: Anthropic | null = null;

export class AiNotConfiguredError extends Error {}
export class AiRefusedError extends Error {}

function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    throw new AiNotConfiguredError(
      "No Anthropic credentials found. Add ANTHROPIC_API_KEY to .env.local and restart the app.",
    );
  }
  client ??= new Anthropic();
  return client;
}

/** One structured request to Claude, parsed and validated against a Zod schema. */
export async function generate<T extends z.ZodType>(opts: {
  schema: T;
  system: string;
  prompt: string;
  effort?: "low" | "medium" | "high";
}): Promise<z.infer<T>> {
  const response = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    // If a request is declined, the API retries it on a fallback model automatically.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: opts.effort ?? "medium", format: betaZodOutputFormat(opts.schema) },
    system: opts.system,
    messages: [{ role: "user", content: opts.prompt }],
  });

  if (response.stop_reason === "refusal") {
    throw new AiRefusedError("The AI declined this request. Try rewording your idea.");
  }
  if (response.parsed_output == null) {
    throw new Error("The AI returned an unexpected response. Please try again.");
  }
  return response.parsed_output as z.infer<T>;
}

export function aiErrorResponse(error: unknown): Response {
  if (error instanceof AiNotConfiguredError) {
    return Response.json({ error: error.message, code: "not_configured" }, { status: 503 });
  }
  if (error instanceof AiRefusedError) {
    return Response.json({ error: error.message, code: "refused" }, { status: 422 });
  }
  if (error instanceof Anthropic.AuthenticationError) {
    return Response.json({ error: "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY." }, { status: 401 });
  }
  if (error instanceof Anthropic.RateLimitError) {
    return Response.json({ error: "Rate limited by the AI service. Wait a moment and try again." }, { status: 429 });
  }
  if (error instanceof Anthropic.APIError) {
    return Response.json({ error: `AI service error (${error.status}): ${error.message}` }, { status: 502 });
  }
  console.error(error);
  return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
}

/** Parse a JSON request body, or return a 400 response. */
export async function readJson<T>(req: Request): Promise<T | Response> {
  try {
    return (await req.json()) as T;
  } catch {
    return Response.json({ error: "Request body must be JSON" }, { status: 400 });
  }
}
