import { connection } from "next/server";

/** Which AI services are configured, so the UI can explain what's missing. */
export async function GET() {
  await connection();
  return Response.json({
    anthropic: !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN),
    openai: !!process.env.OPENAI_API_KEY,
  });
}
