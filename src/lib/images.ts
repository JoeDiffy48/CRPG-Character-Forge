import "server-only";
import OpenAI from "openai";

// Fast general-purpose image model. Override with OPENAI_IMAGE_MODEL (e.g. gpt-image-2.6-sunburst).
const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-2.6-flare";

let client: OpenAI | null = null;

export class ImagesNotConfiguredError extends Error {}

export async function generatePortrait(prompt: string): Promise<Buffer> {
  if (!process.env.OPENAI_API_KEY) {
    throw new ImagesNotConfiguredError(
      "No OpenAI key found. Add OPENAI_API_KEY to .env.local and restart the app, or upload your own image.",
    );
  }
  client ??= new OpenAI();
  const result = await client.images.generate({
    model: IMAGE_MODEL,
    prompt,
    size: "1024x1536",
    quality: "medium",
    output_format: "webp",
    output_compression: 85,
  });
  const b64 = result.data?.[0]?.b64_json;
  if (!b64) throw new Error("The image service returned no image. Try again.");
  return Buffer.from(b64, "base64");
}

export function imageErrorResponse(error: unknown): Response | null {
  if (error instanceof ImagesNotConfiguredError) {
    return Response.json({ error: error.message, code: "not_configured" }, { status: 503 });
  }
  if (error instanceof OpenAI.AuthenticationError) {
    return Response.json({ error: "The OpenAI API key was rejected. Check OPENAI_API_KEY." }, { status: 401 });
  }
  if (error instanceof OpenAI.RateLimitError) {
    return Response.json({ error: "The image service is rate limited. Wait a moment and try again." }, { status: 429 });
  }
  if (error instanceof OpenAI.BadRequestError) {
    return Response.json(
      { error: `The image service rejected the prompt: ${error.message}. Try editing the prompt.` },
      { status: 422 },
    );
  }
  if (error instanceof OpenAI.APIError) {
    return Response.json({ error: `Image service error (${error.status}): ${error.message}` }, { status: 502 });
  }
  return null;
}
