import { readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { prisma } from "@imerbela/db";
import { dealerDocsDir } from "@imerbela/orders";
import { getAdmin } from "@/lib/session";

const TYPES: Record<string, string> = { ".pdf": "application/pdf", ".jpg": "image/jpeg", ".png": "image/png" };

/** Dealer trade licences and VAT certificates. Signed-in admins only; the storefront has no route to these files. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const notFound = new Response("Not found", { status: 404 });
  if (!(await getAdmin())) return notFound;
  const { id, kind } = await params;
  const dealer = Number.isInteger(Number(id)) ? await prisma.dealerProfile.findUnique({ where: { id: Number(id) } }) : null;
  const name = kind === "licence" ? dealer?.tradeLicenseDoc : kind === "vat" ? dealer?.trnDoc : null;
  const type = name && TYPES[extname(name)];
  if (!name || !type) return notFound;
  try {
    const body = await readFile(join(dealerDocsDir(), basename(name)));
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return notFound;
  }
}
