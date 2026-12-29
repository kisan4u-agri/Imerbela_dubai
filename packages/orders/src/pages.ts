import { prisma, type Prisma } from "@imerbela/db";

/** Simple content pages (About, policies) edited in the admin panel and stored as settings "page:<slug>". */
export const CONTENT_PAGES = [
  { slug: "about", title: "About us" },
  { slug: "privacy-policy", title: "Privacy Policy" },
  { slug: "refund-policy", title: "Refund Policy" },
  { slug: "shipping-policy", title: "Shipping Policy" },
  { slug: "terms-of-service", title: "Terms of Service" },
] as const;

export type ContentPage = { title: string; html: string };

export async function getContentPage(slug: string): Promise<ContentPage | null> {
  const def = CONTENT_PAGES.find((p) => p.slug === slug);
  if (!def) return null;
  const row = await prisma.setting.findUnique({ where: { key: `page:${slug}` } });
  const value = (row?.value ?? {}) as Partial<ContentPage>;
  return { title: value.title || def.title, html: value.html ?? "" };
}

export async function saveContentPage(slug: string, page: ContentPage) {
  const value = page as unknown as Prisma.InputJsonValue;
  await prisma.setting.upsert({ where: { key: `page:${slug}` }, update: { value }, create: { key: `page:${slug}`, value } });
}
