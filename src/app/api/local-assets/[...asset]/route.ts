import fs from "node:fs";
import path from "node:path";
import { CONTENT_ROOT } from "@/lib/contentRoot";

export const runtime = "nodejs";
const contentTypes: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif" };

export async function GET(_request: Request, context: { params: Promise<{ asset: string[] }> }) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const { asset } = await context.params;
  const root = path.join(CONTENT_ROOT, "assets");
  const file = path.resolve(root, ...asset);
  const relative = path.relative(root, file);
  const contentType = contentTypes[path.extname(file).toLowerCase()];
  if (relative.startsWith("..") || path.isAbsolute(relative) || !contentType) return new Response(null, { status: 404 });
  try {
    const actualRelative = path.relative(fs.realpathSync(root), fs.realpathSync(file));
    if (actualRelative.startsWith("..") || path.isAbsolute(actualRelative)) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(fs.readFileSync(file)), { headers: { "Content-Type": contentType, "Cache-Control": "no-store" } });
  } catch { return new Response(null, { status: 404 }); }
}
