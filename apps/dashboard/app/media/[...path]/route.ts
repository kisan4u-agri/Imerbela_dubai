import { open, readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { mediaDir } from "@imerbela/orders";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".avif": "image/avif", ".mp4": "video/mp4",
};

/** Serves product images from MEDIA_DIR (downloaded Shopify images and admin uploads). */
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const root = mediaDir();
  const file = normalize(join(root, ...(await params).path.map(decodeURIComponent)));
  const type = TYPES[extname(file).toLowerCase()];
  if (!file.startsWith(root + sep) || !type) return new Response("Not found", { status: 404 });
  try {
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") ?? "");
    if (range) {
      const handle = await open(file);
      try {
        const { size } = await handle.stat();
        const start = Number(range[1]);
        const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
        if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
        const part = Buffer.alloc(end - start + 1);
        await handle.read(part, 0, part.length, start);
        return new Response(part, { status: 206, headers: { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable" } });
      } finally {
        await handle.close();
      }
    }
    const body = await readFile(file);
    return new Response(body, { headers: { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
