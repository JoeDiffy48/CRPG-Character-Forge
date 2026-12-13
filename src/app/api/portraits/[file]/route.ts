import { readPortrait } from "@/lib/portraits";

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const portrait = await readPortrait(file);
  if (!portrait) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(portrait.bytes), {
    headers: { "Content-Type": portrait.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
