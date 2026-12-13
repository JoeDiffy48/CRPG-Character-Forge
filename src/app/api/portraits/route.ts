import { IMAGE_TYPES, savePortrait } from "@/lib/portraits";

const MAX_BYTES = 8 * 1024 * 1024;

/** Upload your own portrait image. */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: "Upload an image as form data" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file uploaded" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Images must be under 8 MB" }, { status: 413 });
  const ext = Object.entries(IMAGE_TYPES).find(([, type]) => type === file.type)?.[0];
  if (!ext) return Response.json({ error: "Use a PNG, JPEG, or WebP image" }, { status: 415 });
  const url = await savePortrait(Buffer.from(await file.arrayBuffer()), ext);
  return Response.json({ url });
}
