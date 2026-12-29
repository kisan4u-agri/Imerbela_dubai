import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { mediaDir } from "@imerbela/orders";

const RULES = {
  image: { types: new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]), mb: 8, hint: "a jpg, png, webp or avif picture" },
  video: { types: new Set([".mp4"]), mb: 40, hint: "an mp4 video" },
};
type Pending = { url: string; write: () => Promise<void> };

/** Checks an uploaded file. Returns nothing when the field was left empty, or a message when the file can't be used. */
export function checkUpload(form: FormData, field: string, kind: keyof typeof RULES, prefix: string): Pending | string | null {
  const file = form.get(field);
  if (!(file instanceof File) || !file.size) return null;
  const ext = extname(file.name).toLowerCase();
  const rule = RULES[kind];
  if (!rule.types.has(ext)) return `${file.name} is not ${rule.hint}.`;
  if (file.size > rule.mb * 1024 * 1024) return `${file.name} is over ${rule.mb} MB.`;
  const name = `${prefix}-${randomBytes(6).toString("hex")}${ext}`;
  return {
    url: `/media/uploads/${name}`,
    write: async () => {
      const dir = join(mediaDir(), "uploads");
      await mkdir(dir, { recursive: true });
      await writeFile(join(dir, name), Buffer.from(await file.arrayBuffer()));
    },
  };
}
