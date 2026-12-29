import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

function repoRoot(): string {
  let dir = process.cwd();
  while (!existsSync(join(dir, "pnpm-workspace.yaml"))) {
    const up = dirname(dir);
    if (up === dir) return process.cwd();
    dir = up;
  }
  return dir;
}

const fromRoot = (dir: string) => (isAbsolute(dir) ? dir : resolve(repoRoot(), dir));

/** Public images: the catalogue in products/, admin uploads in uploads/. */
export const mediaDir = () => fromRoot(process.env.MEDIA_DIR || "./storage/media");

/** Dealers' trade licences and VAT certificates. Only the admin panel may read these. */
export const dealerDocsDir = () => join(fromRoot(process.env.PRIVATE_DIR || "./storage/private"), "dealer-docs");
