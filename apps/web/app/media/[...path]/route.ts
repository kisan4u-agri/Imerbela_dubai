import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { mediaDir } from "@imerbela/orders";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".avif": "image/avif", ".mp4": "video/mp4",
};

/** Serves product images from MEDIA_DIR (downloaded Shopify images and admin uploads). */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const root = mediaDir();
  const file = normalize(join(root, ...(await params).path.map(decodeURIComponent)));
  const type = TYPES[extname(file).toLowerCase()];
  if (!file.startsWith(root + sep) || !type) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(file);
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
